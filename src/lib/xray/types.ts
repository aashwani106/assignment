export type StepType = 'LLM' | 'API' | 'FILTER' | 'RANKING' | 'GENERIC';

export interface XRayStep {
    id: string;
    traceId?: string; // Back-reference for debugging context
    name: string;
    type: StepType;
    contextId?: string; // For linking sub-pipelines or related flows
    input?: Record<string, any>;
    output?: Record<string, any>;
    reasoning?: string; // Human-readable explanation (Crucial for X-Ray)
    warnings?: string[]; // Non-fatal issues (e.g., "Low confidence match")
    evaluations?: Array<Record<string, any>>; // Structured data for table views (e.g., filter pass/fail list)
    metadata?: Record<string, any>; // Generic flexible bucket
    timestamp: number;
    duration?: number;
}

export interface XRayTrace {
    id: string;
    name: string;
    startTime: number;
    endTime?: number;
    status: 'PENDING' | 'SUCCESS' | 'FAILURE';
    initialInput: Record<string, any>;
    finalOutput?: Record<string, any>;
    steps: XRayStep[];
    error?: string;
}
