// Runs every scheduling algorithm against the same workload for side-by-side comparison.
import { fcfs } from "../fcfs/scheduler.ts";
import {
	priority,
	readyOrder as priorityReadyOrder,
} from "../priority/scheduler.ts";
import {
	roundRobin,
	readyOrder as roundRobinReadyOrder,
} from "../round-robin/scheduler.ts";
import { sjf, readyOrder as sjfReadyOrder } from "../sjf/scheduler.ts";
import { srtf, readyOrder as srtfReadyOrder } from "../srtf/scheduler.ts";
import { summarize } from "./metrics.ts";
import type {
	Process,
	ReadyComparatorFactory,
	Schedule,
	ScheduleSummary,
} from "./types.ts";

export interface ComparisonRow {
	slug: string;
	shortName: string;
	schedule: Schedule | null;
	summary: ScheduleSummary | null;
	compareReady: ReadyComparatorFactory | undefined;
	error: string | null;
}

export interface CompareOptions {
	quantum: number;
	priorityPreemptive: boolean;
}

function safeReady(
	ready: () => ReadyComparatorFactory,
): ReadyComparatorFactory | undefined {
	try {
		return ready();
	} catch {
		return undefined;
	}
}

export function compareAlgorithms(
	processes: readonly Process[],
	{ quantum, priorityPreemptive }: CompareOptions,
	include?: ReadonlySet<string>,
): ComparisonRow[] {
	const runners: ReadonlyArray<
		readonly [
			slug: string,
			shortName: string,
			run: () => Schedule,
			ready?: () => ReadyComparatorFactory,
		]
	> = [
		["fcfs", "FCFS", () => fcfs(processes)],
		["sjf", "SJF", () => sjf(processes), () => sjfReadyOrder(processes)],
		["srtf", "SRTF", () => srtf(processes), () => srtfReadyOrder(processes)],
		[
			"priority",
			"Priority",
			() => priority(processes, priorityPreemptive),
			() => priorityReadyOrder(processes),
		],
		[
			"round-robin",
			"RR",
			() => roundRobin(processes, quantum),
			() => roundRobinReadyOrder(processes, quantum),
		],
	];
	const selected = include
		? runners.filter(([slug]) => include.has(slug))
		: runners;

	return selected.map(([slug, shortName, run, ready]) => {
		try {
			const schedule = run();
			return {
				slug,
				shortName,
				schedule,
				summary: summarize(schedule),
				compareReady: ready ? safeReady(ready) : undefined,
				error: null,
			};
		} catch (failure) {
			if (failure instanceof RangeError) {
				return {
					slug,
					shortName,
					schedule: null,
					summary: null,
					compareReady: undefined,
					error: failure.message,
				};
			}
			throw failure;
		}
	});
}
