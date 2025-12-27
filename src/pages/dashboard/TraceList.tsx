import { useEffect, useState } from 'react';
import { xray } from '@/lib/xray/client';
import type { XRayTrace } from '@/lib/xray/types';
import { Link } from 'react-router-dom';
import { Activity, Clock, CheckCircle, XCircle, Trash2, RefreshCw } from 'lucide-react';

export default function TraceList() {
    const [traces, setTraces] = useState<XRayTrace[]>([]);

    const load = () => setTraces(xray.getAllTraces());

    useEffect(() => {
        load();
        // Subscribe to real-time updates
        const unsubscribe = xray.subscribe(load);
        return () => unsubscribe();
    }, []);

    const handleClear = () => {
        if (confirm('Are you sure you want to clear all traces?')) {
            xray.clear();
            load();
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-8">
            <div className="flex justify-between items-end mb-10 border-b border-neutral-800 pb-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                        <Activity className="text-blue-500" strokeWidth={2.5} size={28} />
                        X-Ray Traces
                    </h1>
                    <p className="text-neutral-500 mt-2 text-sm">Monitor and debug your algorithmic pipelines.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={load}
                        className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition-all active:scale-95"
                        title="Refresh List"
                    >
                        <RefreshCw size={18} />
                    </button>
                    <button
                        onClick={handleClear}
                        className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 rounded-md text-xs font-semibold transition-all active:scale-95"
                    >
                        <Trash2 size={14} /> Clear History
                    </button>
                </div>
            </div>

            <div className="grid gap-3">
                {traces.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 px-4 text-center border-2 border-dashed border-neutral-800 rounded-xl bg-neutral-900/30">
                        <div className="bg-neutral-800 p-4 rounded-full mb-4">
                            <Activity className="text-neutral-600" size={32} />
                        </div>
                        <h3 className="text-lg font-medium text-neutral-300">No traces recorded yet</h3>
                        <p className="text-neutral-500 max-w-sm mt-2 text-sm">Run a pipeline from the demo runner sidebar to generate X-Ray data.</p>
                    </div>
                ) : (
                    traces.map(trace => (
                        <Link
                            key={trace.id}
                            to={`/trace/${trace.id}`}
                            className="group block p-5 bg-neutral-900/50 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            <div className="flex justify-between items-center">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="font-semibold text-base text-neutral-200 group-hover:text-white transition-colors">
                                            {trace.name}
                                        </h3>
                                        <span className="text-neutral-600 text-[10px] font-mono bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-800">
                                            {trace.id.slice(0, 8)}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-neutral-500 font-medium">
                                        <span className="flex items-center gap-1.5">
                                            <Clock size={12} />
                                            {new Date(trace.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </span>
                                        <span className="w-1 h-1 bg-neutral-700 rounded-full"></span>
                                        <span>{trace.steps.length} steps</span>
                                        {trace.finalOutput && (
                                            <>
                                                <span className="w-1 h-1 bg-neutral-700 rounded-full"></span>
                                                <span className="truncate max-w-[200px] text-neutral-400">
                                                    Result: {trace.finalOutput.name || trace.finalOutput.title || 'OK'}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase ${trace.status === 'SUCCESS' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                                    trace.status === 'FAILURE' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                        'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                                    }`}>
                                    {trace.status === 'SUCCESS' ? <CheckCircle size={12} /> :
                                        trace.status === 'FAILURE' ? <XCircle size={12} /> :
                                            <Activity size={12} />}
                                    {trace.status}
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
}
