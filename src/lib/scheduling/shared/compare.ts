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
	schedule: Schedule | null;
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
	include?: ReadonlySet<string>,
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
	const selected = include
		? runners.filter(([slug]) => include.has(slug))
		: runners;

	return selected.map(([slug, shortName, run]) => {
		try {
			const schedule = run();
			return {
				slug,
				shortName,
				schedule,
				summary: summarize(schedule),
				error: null,
			};
		} catch (failure) {
			if (failure instanceof RangeError) {
				return {
					slug,
					shortName,
					schedule: null,
					summary: null,
					error: failure.message,
				};
			}
			throw failure;
		}
	});
}
