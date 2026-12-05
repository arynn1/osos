// Input and output shapes shared by every scheduling algorithm.

export interface Process {
	id: string;
	arrival: number;
	burst: number;
	priority?: number;
}

export type Segment =
	| { kind: "run"; process: string; start: number; end: number }
	| { kind: "idle"; start: number; end: number };

export interface ProcessResult {
	id: string;
	arrival: number;
	burst: number;
	start: number;
	completion: number;
	turnaround: number;
	waiting: number;
	response: number;
}

export interface Schedule {
	segments: readonly Segment[];
	results: readonly ProcessResult[];
}

export type ReadyComparatorFactory = (
	time: number,
	schedule: Schedule,
) => (a: ProcessResult, b: ProcessResult) => number;

export interface ScheduleSummary {
	averageWaiting: number;
	averageTurnaround: number;
	averageResponse: number;
	makespan: number;
	utilization: number;
	throughput: number;
}
