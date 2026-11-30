// Shared types for the algorithm catalogue and its sample timelines.

export type Family = "non-preemptive" | "preemptive";

export interface SampleProcess {
	id: string;
	arrival: number;
	burst: number;
	priority: number;
}

export interface Segment {
	process: string;
	start: number;
	end: number;
}

export interface Algorithm {
	slug: string;
	name: string;
	shortName: string;
	modes: readonly Family[];
	tagline: string;
	summary: string;
	preview: readonly Segment[];
}

export interface ScheduleMetrics {
	averageWaiting: number;
	averageTurnaround: number;
	contextSwitches: number;
	makespan: number;
}
