import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, Brain, Filter, Search, Trophy, Clock, Activity } from 'lucide-react';
import { xray } from '@/lib/xray/client';
import type { XRayTrace } from '@/lib/xray/types';

export default function TraceDetail() {
    const { id } = useParams();
    const [trace, setTrace] = useState<XRayTrace | null>(null);

    useEffect(() => {
        if (id) {
            const data = xray.getTrace(id);
            if (data) setTrace(data);
        }
    }, [id]);

    if (!trace) {
        return (
            <div className="p-8 text-center">
                <div className="text-gray-500 mb-4">Trace not found</div>
                <Link to="/" className="text-blue-400 hover:text-blue-300">Back to List</Link>
            </div>
        );
    }

    const duration = trace.endTime ? ((trace.endTime - trace.startTime) / 1000).toFixed(2) : 'Running...';

    return (
        <div className="max-w-5xl mx-auto p-8 pb-32">
            {/* Header */}
            <div className="mb-10">
                <Link to="/" className="inline-flex items-center gap-2 text-neutral-500 hover:text-white mb-6 transition-colors font-medium text-sm group">
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Traces
                </Link>

                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight">{trace.name}</h1>
                        <div className="flex items-center gap-4 text-sm text-neutral-500">
                            <span className="bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded-md font-mono text-xs border border-neutral-700">{trace.id}</span>
                            <span className="flex items-center gap-1.5"><Clock size={14} /> {new Date(trace.startTime).toLocaleString()}</span>
                            <span>Duration: <span className="text-neutral-300 font-medium">{duration}s</span></span>
                        </div>
                    </div>

                    <div className={`px-4 py-1.5 rounded-full font-bold flex items-center gap-2 text-sm border shadow-sm ${trace.status === 'SUCCESS' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                        trace.status === 'FAILURE' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                        }`}>
                        {trace.status === 'SUCCESS' ? <CheckCircle size={16} /> : <Activity size={16} />}
                        {trace.status}
                    </div>
                </div>
            </div>

            {/* Error Banner */}
            {trace.error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 mb-10 text-red-200 shadow-sm">
                    <div className="font-bold flex items-center gap-2 mb-2 text-red-400"><XCircle size={18} /> Pipeline Failed</div>
                    <div className="font-mono text-xs opacity-90 bg-red-950/30 p-3 rounded-lg border border-red-500/10 overflow-x-auto">
                        {trace.error}
                    </div>
                </div>
            )}

            {/* Timeline */}
            <div className="space-y-8 relative">
                {/* Continuous Line */}
                <div className="absolute left-[26px] top-6 bottom-6 w-0.5 bg-neutral-800 z-0"></div>

                {trace.steps.map((step, index) => (
                    <div key={step.id} className="relative z-10 pl-20 group">
                        {/* Step Icon */}
                        <div className={`absolute left-0 top-0 w-14 h-14 rounded-2xl border-[4px] border-[#050505] flex items-center justify-center shadow-lg z-20 transition-transform group-hover:scale-105 ${step.type === 'LLM' ? 'bg-purple-600 text-white' :
                            step.type === 'FILTER' ? 'bg-orange-500 text-white' :
                                step.type === 'RANKING' ? 'bg-emerald-600 text-white' :
                                    'bg-blue-600 text-white'
                            }`}>
                            {step.type === 'LLM' && <Brain size={24} />}
                            {step.type === 'FILTER' && <Filter size={24} />}
                            {step.type === 'RANKING' && <Trophy size={24} />}
                            {step.type === 'API' && <Search size={24} />}
                        </div>

                        {/* Step Card */}
                        <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden hover:border-neutral-700 transition-all shadow-sm group-hover:shadow-md">

                            {/* Card Header */}
                            <div className="px-6 py-4 border-b border-neutral-800 flex justify-between items-center bg-neutral-900">
                                <div>
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${step.type === 'LLM' ? 'text-purple-400 border-purple-500/30 bg-purple-500/10' :
                                            step.type === 'FILTER' ? 'text-orange-400 border-orange-500/30 bg-orange-500/10' :
                                                'text-blue-400 border-blue-500/30 bg-blue-500/10'
                                            }`}>
                                            {step.type}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-lg text-white tracking-tight">{step.name}</h3>
                                </div>
                                <div className="text-xs text-neutral-500 font-mono font-medium">
                                    +{step.timestamp - trace.startTime}ms
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Reasoning "X-Ray" View */}
                                {step.reasoning && (
                                    <div className="bg-neutral-950 p-4 rounded-lg border border-neutral-800/50 relative overflow-hidden">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                                        <div className="text-xs text-blue-400 font-bold uppercase mb-2 flex items-center gap-1.5">
                                            <Activity size={12} /> Decision Reasoning
                                        </div>
                                        <p className="text-neutral-300 text-sm leading-relaxed">{step.reasoning}</p>
                                    </div>
                                )}

                                {/* Structured Evaluations Table */}
                                {step.evaluations && step.evaluations.length > 0 && (
                                    <div className="mt-4">
                                        <div className="text-xs text-neutral-500 font-bold uppercase mb-3 px-1">Evaluations Breakdown</div>
                                        <div className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950/50">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-neutral-950 text-neutral-400 font-medium text-xs uppercase border-b border-neutral-800">
                                                    <tr>
                                                        <th className="p-3 pl-4">Item</th>
                                                        <th className="p-3">Status</th>
                                                        <th className="p-3">Reason / Detail</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-neutral-800/50">
                                                    {step.evaluations.map((ev, i) => (
                                                        <tr key={i} className="hover:bg-neutral-900/50 transition-colors">
                                                            <td className="p-3 pl-4 font-medium text-neutral-200">{ev.name || ev.item || `Candidate #${i + 1}`}</td>
                                                            <td className="p-3">
                                                                {ev.status === 'PASS' || ev.is_competitor === true ? (
                                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/20">PASS</span>
                                                                ) : ev.status === 'SCORED' ? (
                                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">SCORED</span>
                                                                ) : (
                                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20">FAIL</span>
                                                                )}
                                                            </td>
                                                            <td className="p-3 text-neutral-400 text-xs font-mono">
                                                                {ev.reason || ev.detail || '-'}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* Collapsible JSON Details */}
                                {(step.input || step.output) && (
                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        {[
                                            { label: 'Input', data: step.input },
                                            { label: 'Output', data: step.output }
                                        ].map((block, i) => block.data && (
                                            <div key={i}>
                                                <div className="text-[10px] text-neutral-500 font-bold uppercase mb-1.5 px-1">{block.label}</div>
                                                <pre className="text-[10px] bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-neutral-400 overflow-x-auto font-mono leading-relaxed custom-scrollbar max-h-40">
                                                    {JSON.stringify(block.data, null, 2)}
                                                </pre>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
