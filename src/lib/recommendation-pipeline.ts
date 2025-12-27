import { xray } from './xray/client';

// Mock Data
interface Movie {
    id: string;
    title: string;
    genre: string;
    rating: number; // 0-10
    availableRegions: string[];
}

const MOCK_MOVIES: Movie[] = [
    { id: 'm1', title: 'Inception', genre: 'Sci-Fi', rating: 9.3, availableRegions: ['US', 'UK', 'CA'] },
    { id: 'm2', title: 'The Godfather', genre: 'Crime', rating: 9.8, availableRegions: ['US', 'CA'] },
    { id: 'm3', title: 'Parasite', genre: 'Thriller', rating: 9.1, availableRegions: ['KR', 'UK'] },
    { id: 'm4', title: 'Minions', genre: 'Animation', rating: 6.8, availableRegions: ['US', 'UK', 'CA', 'KR'] },
    { id: 'm5', title: 'Sharknado', genre: 'Action', rating: 3.2, availableRegions: ['US'] },
    { id: 'm6', title: 'Planet Earth', genre: 'Documentary', rating: 9.9, availableRegions: ['UK'] },
    { id: 'm7', title: 'Unknown Indie Film', genre: 'Drama', rating: 7.2, availableRegions: [] }, // Unavailable
];

// User Profile Mock
interface UserProfile {
    id: string;
    region: string;
    favoriteGenres: string[];
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function runRecommendationPipeline(userRegion: string = 'US') {
    const user: UserProfile = {
        id: 'u123',
        region: userRegion,
        favoriteGenres: ['Sci-Fi', 'Crime', 'Thriller']
    };

    // 1. Start Trace
    const traceId = xray.start({
        name: 'Movie Recommendation Engine',
        initialInput: { userRegion, favoriteGenres: user.favoriteGenres }
    });

    try {
        // --- STEP 1: FETCH CANDIDATES ---
        await sleep(600);
        // Simulate DB fetch
        const candidates = [...MOCK_MOVIES];

        xray.step(traceId, {
            name: 'Fetch Candidates',
            type: 'API',
            input: { limit: 50, source: 'postgres_replica' },
            output: { count: candidates.length },
            reasoning: 'Retrieved generic heavy-hitters list from DB.'
        });

        // --- STEP 2: AVAILABILITY FILTER ---
        await sleep(300);
        const available: Movie[] = [];
        const blocked: any[] = [];

        for (const m of candidates) {
            if (m.availableRegions.includes(user.region)) {
                available.push(m);
            } else {
                blocked.push({ title: m.title, reason: `Not available in ${user.region}` });
            }
        }

        xray.step(traceId, {
            name: 'Filter Availability',
            type: 'FILTER',
            input: { candidates: candidates.length, userRegion: user.region },
            output: { available: available.length },
            // The structured breakdown
            evaluations: [
                ...available.map(m => ({ item: m.title, status: 'PASS', reason: 'Available' })),
                ...blocked.map(b => ({ item: b.title, status: 'FAIL', reason: b.reason }))
            ],
            reasoning: `Removed ${blocked.length} titles due to geo-licensing restrictions.`
        });

        // --- STEP 3: PERSONALIZATION RANKING ---
        await sleep(800);

        // Simple scoring logic
        const scored = available.map(m => {
            let score = m.rating; // Base score is IMDB rating

            // Boost if genre matches
            if (user.favoriteGenres.includes(m.genre)) {
                score += 2.0;
            }

            return { ...m, score };
        });

        // Sort by score desc
        scored.sort((a, b) => b.score - a.score);
        const topPick = scored[0];

        // Log the scoring logic
        xray.step(traceId, {
            name: 'Personalize & Rank',
            type: 'RANKING',
            input: { items: available.length },
            output: { topMatch: topPick.title, score: topPick.score },
            evaluations: scored.map(s => ({
                item: s.title,
                status: 'SCORED',
                detail: `Score: ${s.score.toFixed(1)} (Base: ${s.rating} + Genre Boost: ${user.favoriteGenres.includes(s.genre) ? '+2.0' : '0'})`
            })),
            reasoning: `Boosted ${user.favoriteGenres.join(', ')} titles by +2.0 points.`
        });

        // --- STEP 4: FINAL SELECTION ---
        xray.finish(traceId, { finalOutput: topPick });
        return topPick;

    } catch (err: any) {
        xray.finish(traceId, { error: err.message });
        throw err;
    }
}
