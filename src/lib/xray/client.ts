import type { XRayTrace, XRayStep } from './types';

class XRayClient {
    private traces: Map<string, XRayTrace> = new Map();
    private storageKey = 'xray_traces';

    constructor() {
        this.load();
    }

    private load() {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    if (Array.isArray(parsed)) {
                        parsed.forEach((t: XRayTrace) => this.traces.set(t.id, t));
                    }
                } catch (e) {
                    console.error('Failed to load X-Ray traces:', e);
                }
            }
        }
    }

    private listeners: (() => void)[] = [];

    private persist() {
        if (typeof window !== 'undefined') {
            const allTraces = Array.from(this.traces.values());
            localStorage.setItem(this.storageKey, JSON.stringify(allTraces));
            this.notify();
        }
    }

    private notify() {
        this.listeners.forEach(cb => cb());
    }

    /**
     * Subscribe to changes
     */
    subscribe(listener: () => void): () => void {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    /**
     * Start a new trace session
     */
    start(config: { name: string; initialInput?: Record<string, any>; contextId?: string }): string {
        const id = crypto.randomUUID();
        const trace: XRayTrace = {
            id,
            name: config.name,
            startTime: Date.now(),
            status: 'PENDING',
            initialInput: config.initialInput || {},
            steps: [],
        };
        this.traces.set(id, trace);
        this.persist();
        return id;
    }

    /**
     * Log a specific step in the pipeline
     */
    step(traceId: string, stepData: Omit<XRayStep, 'id' | 'timestamp'>) {
        const trace = this.traces.get(traceId);
        if (!trace) {
            console.warn(`XRay: Trace ${traceId} not found.`);
            return;
        }

        const step: XRayStep = {
            ...stepData,
            id: crypto.randomUUID(),
            traceId: traceId,
            timestamp: Date.now(),
        };

        trace.steps.push(step);
        this.persist();
    }

    /**
     * Finish the trace, marking it as SUCCESS or FAILURE
     */
    finish(traceId: string, result: { finalOutput?: Record<string, any>; error?: string }) {
        const trace = this.traces.get(traceId);
        if (!trace) return;

        trace.endTime = Date.now();
        trace.status = result.error ? 'FAILURE' : 'SUCCESS';
        trace.finalOutput = result.finalOutput;
        trace.error = result.error;

        // Explicitly persist one last time
        this.persist();
    }

    /**
     * Retrieve a single trace by ID
     */
    getTrace(id: string): XRayTrace | undefined {
        return this.traces.get(id);
    }

    /**
     * Get all traces (useful for the Dashboard list)
     */
    getAllTraces(): XRayTrace[] {
        // Return sorted by newest first
        return Array.from(this.traces.values()).sort((a, b) => b.startTime - a.startTime);
    }

    /**
     * Clear all traces (useful for debugging/resetting)
     */
    clear() {
        this.traces.clear();
        this.persist();
    }
}

// Export a singleton instance
export const xray = new XRayClient();
