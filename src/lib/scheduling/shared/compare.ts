// Runs every scheduling algorithm against the same workload for side-by-side comparison.
import { fcfs } from "../fcfs/scheduler.ts";
import { priority } from "../priority/scheduler.ts";
import { roundRobin } from "../round-robin/scheduler.ts";
import { sjf } from "../sjf/scheduler.ts";
import { srtf } from "../srtf/scheduler.ts";
import { summarize } from "./metrics.ts";
import type { Process, Schedule, ScheduleSummary } from "./types.ts";

export interface ComparisonRow {
	slug: string;
	shortName: string;
	summary: ScheduleSummary | null;
	error: string | null;
}

export interface CompareOptions {
	quantum: number;
	priorityPreemptive: boolean;
}

export function compareAlgorithms(
	processes: readonly Process[],
	{ quantum, priorityPreemptive }: CompareOptions,
): ComparisonRow[] {
	const runners: ReadonlyArray<
		readonly [slug: string, shortName: string, run: () => Schedule]
	> = [
		["fcfs", "FCFS", () => fcfs(processes)],
		["sjf", "SJF", () => sjf(processes)],
		["srtf", "SRTF", () => srtf(processes)],
		["priority", "Priority", () => priority(processes, priorityPreemptive)],
		["round-robin", "RR", () => roundRobin(processes, quantum)],
	];

	return runners.map(([slug, shortName, run]) => {
		try {
			return { slug, shortName, summary: summarize(run()), error: null };
		} catch (failure) {
			if (failure instanceof RangeError) {
				return { slug, shortName, summary: null, error: failure.message };
			}
			throw failure;
		}
	});
}
