import { xray } from './xray/client';

// Types for our Mock Domain
interface Product {
    id: string;
    name: string;
    price: number;
    rating: number;
    reviews: number;
    isCompetitor: boolean; // Hidden truth for simulation
}

const MOCK_PRODUCTS: Product[] = [
    { id: 'p1', name: 'HydroFlask 32oz', price: 45, rating: 4.8, reviews: 8000, isCompetitor: true },
    { id: 'p2', name: 'Yeti Rambler', price: 35, rating: 4.7, reviews: 5000, isCompetitor: true },
    { id: 'p3', name: 'Cheap Plastic Bottle', price: 9, rating: 3.2, reviews: 45, isCompetitor: true },
    { id: 'p4', name: 'Luxury Titanium Flask', price: 150, rating: 4.9, reviews: 200, isCompetitor: true },
    { id: 'p5', name: 'Bottle Cleaning Brush', price: 12, rating: 4.5, reviews: 3000, isCompetitor: false }, // False positive
    { id: 'p6', name: 'Replacement Lid', price: 8, rating: 4.2, reviews: 1000, isCompetitor: false },
    { id: 'p7', name: 'Generic Steel Bottle', price: 25, rating: 4.0, reviews: 500, isCompetitor: true },
    { id: 'p8', name: 'Kids Sippy Cup', price: 15, rating: 4.6, reviews: 1200, isCompetitor: false },
];

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function runCompetitorPipeline(userProduct: string) {
    // 1. Start Trace
    const traceId = xray.start({
        name: 'Competitor Selection Pipeline',
        initialInput: { product: userProduct }
    });

    try {
        // --- STEP 1: KEYWORD GENERATION (Mock LLM) ---
        await sleep(800);
        const keywords = [`${userProduct} insulated`, `${userProduct} stainless steel`, 'water bottle 32oz'];

        xray.step(traceId, {
            name: 'Generate Keywords',
            type: 'LLM',
            input: { product: userProduct },
            output: { keywords },
            reasoning: 'Extracted core attributes: material (steel) and type (bottle).'
        });

        // --- STEP 2: SEARCH (Mock API) ---
        await sleep(1200);
        // Simulate fetching random subset of products
        const rawCandidates = MOCK_PRODUCTS.sort(() => 0.5 - Math.random()).slice(0, 6);

        xray.step(traceId, {
            name: 'Candidate Search',
            type: 'API',
            input: { keywords, limit: 10 },
            output: { count: rawCandidates.length, topCandidate: rawCandidates[0].name },
            reasoning: `Found ${rawCandidates.length} potential matches for keywords.`
        });

        // --- STEP 3: FILTERS (Logic) ---
        await sleep(200);
        const minRating = 3.8;
        const maxPrice = 80;

        const passedFilters: Product[] = [];
        const rejected: any[] = [];

        // Filter Logic
        for (const p of rawCandidates) {
            if (p.price > maxPrice) {
                rejected.push({ id: p.id, name: p.name, reason: `Price $${p.price} > $${maxPrice}` });
            } else if (p.rating < minRating) {
                rejected.push({ id: p.id, name: p.name, reason: `Rating ${p.rating} < ${minRating}` });
            } else {
                passedFilters.push(p);
            }
        }

        xray.step(traceId, {
            name: 'Apply Business Rules',
            type: 'FILTER',
            input: { candidates: rawCandidates.length },
            output: { passed: passedFilters.length },
            reasoning: `Filtered ${rejected.length} products. Strict price/rating check.`,
            // Structured "evaluations" for the UI table
            evaluations: [
                ...passedFilters.map(p => ({ name: p.name, status: 'PASS', reason: 'Met all criteria' })),
                ...rejected.map(r => ({ name: r.name, status: 'FAIL', reason: r.reason }))
            ]
        });

        // --- STEP 4: RELEVANCE (Mock LLM) ---
        await sleep(1500);
        const finalCandidates: Product[] = [];
        const relevanceEvaluations: any[] = [];

        for (const p of passedFilters) {
            // Simulate LLM deciding if it's a real competitor
            const isRelevant = p.isCompetitor; // We use our hidden field
            relevanceEvaluations.push({
                name: p.name,
                is_competitor: isRelevant,
                confidence: isRelevant ? 0.95 : 0.88,
                reason: isRelevant ? "Matches product category" : "Identified as accessory/part"
            });

            if (isRelevant) finalCandidates.push(p);
        }

        xray.step(traceId, {
            name: 'LLM Relevance Check',
            type: 'LLM',
            input: { candidates: passedFilters.map(p => p.name) },
            output: { confirmed: finalCandidates.length },
            reasoning: 'Removed accessories and non-competitors.',
            evaluations: relevanceEvaluations
        });

        // --- STEP 5: SELECTION ---
        if (finalCandidates.length === 0) {
            throw new Error("No candidates remained after filtering steps.");
        }

        // Pick best by reviews
        const winner = finalCandidates.sort((a, b) => b.reviews - a.reviews)[0];

        xray.step(traceId, {
            name: 'Final Ranking',
            type: 'RANKING',
            input: { candidates: finalCandidates.length },
            output: { selected: winner.name, metrics: { reviews: winner.reviews } },
            reasoning: 'Selected candidate with highest review count.'
        });

        xray.finish(traceId, { finalOutput: winner });
        return winner;

    } catch (err: any) {
        xray.finish(traceId, { error: err.message });
        throw err;
    }
}
