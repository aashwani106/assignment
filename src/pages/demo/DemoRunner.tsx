import { useState } from 'react';
import { runCompetitorPipeline } from '@/lib/demo-pipeline';
import { runRecommendationPipeline } from '@/lib/recommendation-pipeline';
import { Play, Loader2, AlertCircle, CheckCircle, Film, ShoppingBag } from 'lucide-react';


type DemoType = 'COMPETITOR' | 'NETFLIX';

export default function DemoRunner() {
    const [demoType, setDemoType] = useState<DemoType>('COMPETITOR');

    // Competitor Inputs
    const [product] = useState("Stainless Steel Water Bottle");

    // Netflix Inputs
    const [region, setRegion] = useState("US");

    const [status, setStatus] = useState<'IDLE' | 'RUNNING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [result, setResult] = useState<any>(null);
    const [logs, setLogs] = useState<string[]>([]);

    const handleRun = async () => {
        setStatus('RUNNING');
        setResult(null);

        try {
            let winner: any;
            if (demoType === 'COMPETITOR') {
                setLogs(['Starting Competitor Pipeline...', `Input: ${product}`]);
                winner = await runCompetitorPipeline(product);
                setLogs(prev => [...prev, 'Pipeline finished.', `Selected: ${winner.name}`]);
            } else {
                setLogs(['Starting Recommendation Engine...', `User Region: ${region}`]);
                winner = await runRecommendationPipeline(region);
                setLogs(prev => [...prev, 'Pipeline finished.', `Top Pick: ${winner.title}`]);
            }

            setResult(winner);
            setStatus('SUCCESS');
        } catch (err: any) {
            console.error(err);
            setStatus('ERROR');
            setLogs(prev => [...prev, 'Pipeline failed.', err.message]);
        }
    };

    return (
        <div className="bg-neutral-950 border-l border-neutral-800 p-6 w-80 flex-shrink-0 flex flex-col h-screen fixed right-0 top-0 overflow-y-auto z-50 shadow-2xl">
            <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-500 mb-6 flex items-center gap-2">
                <Play size={16} className="text-green-500" />
                Control Center
            </h2>

            {/* Demo Selector */}
            <div className="mb-8 p-1 rounded-lg bg-neutral-900 border border-neutral-800 flex gap-1">
                <button
                    onClick={() => setDemoType('COMPETITOR')}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wide rounded-md flex items-center justify-center gap-2 transition-all ${demoType === 'COMPETITOR' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300'
                        }`}
                >
                    <ShoppingBag size={14} /> Product
                </button>
                <button
                    onClick={() => setDemoType('NETFLIX')}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wide rounded-md flex items-center justify-center gap-2 transition-all ${demoType === 'NETFLIX' ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300'
                        }`}
                >
                    <Film size={14} /> Netflix
                </button>
            </div>

            <div className="space-y-6">

                {/* Dynamic Inputs based on Type */}
                {demoType === 'COMPETITOR' ? (
                    <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-2">Simulated Context</label>
                        <div className="w-full bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm text-neutral-400 font-medium">
                            Stainless Steel Water Bottle
                        </div>
                    </div>
                ) : (
                    <div>
                        <label className="block text-[10px] font-bold uppercase text-neutral-500 mb-2">User Region (Scenario)</label>
                        <div className="relative">
                            <select
                                value={region}
                                onChange={(e) => setRegion(e.target.value)}
                                className="w-full appearance-none bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm text-white focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 outline-none transition-all cursor-pointer hover:bg-neutral-800/50"
                            >
                                <option value="US">🇺🇸 United States (Success)</option>
                                <option value="UK">🇬🇧 United Kingdom (Mixed)</option>
                                <option value="JP">🇯🇵 Japan (Failure Case)</option>
                            </select>
                            <div className="absolute right-3 top-3.5 pointer-events-none text-neutral-500">
                                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                        </div>
                    </div>
                )}

                <button
                    onClick={handleRun}
                    disabled={status === 'RUNNING'}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-neutral-800 disabled:text-neutral-500 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-blue-900/20"
                >
                    {status === 'RUNNING' ? <Loader2 className="animate-spin" size={18} /> : <Play size={18} fill="currentColor" />}
                    {status === 'RUNNING' ? 'Processing...' : 'Run Pipeline'}
                </button>

                <div className="mt-8 border-t border-neutral-800 pt-6">
                    <h3 className="text-[10px] font-bold uppercase text-neutral-500 mb-3 tracking-wider">Live Console</h3>
                    <div className="bg-black rounded-lg p-4 font-mono text-[10px] leading-relaxed text-green-400 min-h-[180px] max-h-[180px] overflow-y-auto border border-neutral-800 shadow-inner custom-scrollbar">
                        {logs.map((log, i) => (
                            <div key={i} className="mb-1 opacity-90"><span className="text-neutral-600 mr-2">$</span>{log}</div>
                        ))}
                        {logs.length === 0 && <span className="text-neutral-700 italic">Waiting for execution...</span>}
                    </div>
                </div>

                {status === 'SUCCESS' && (
                    <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-2 text-green-400 text-xs font-bold uppercase mb-3">
                            <CheckCircle size={14} /> Pipeline Success
                        </div>
                        <div className="text-sm">
                            <span className="text-neutral-500 text-xs block mb-1">Result</span>
                            <div className="font-bold text-white text-base leading-tight">{result?.name || result?.title}</div>
                            <div className="text-xs text-neutral-400 mt-1 font-mono bg-neutral-900/50 inline-block px-1.5 py-0.5 rounded border border-neutral-800">
                                {demoType === 'COMPETITOR'
                                    ? `$${result?.price} • ${result?.rating}★`
                                    : `${result?.genre} • ${result?.rating}/10 IMDB`
                                }
                            </div>
                        </div>
                    </div>
                )}

                {status === 'ERROR' && (
                    <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase mb-2">
                            <AlertCircle size={14} /> Execution Failed
                        </div>
                        <div className="text-xs text-red-300/80 leading-relaxed">
                            The pipeline encountered a critical error. Check the trace visualization for debugging details.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
