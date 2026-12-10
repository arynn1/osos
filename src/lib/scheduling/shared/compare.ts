// Runs every scheduling algorithm against the same workload for side-by-side comparison.
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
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

interface Runner {
	run: (processes: readonly Process[], options: CompareOptions) => Schedule;
	ready?: (
		processes: readonly Process[],
		options: CompareOptions,
	) => ReadyComparatorFactory;
}

/** Scheduler for each registry slug. */
export const RUNNERS: Readonly<Record<string, Runner>> = {
	fcfs: { run: (processes) => fcfs(processes) },
	sjf: {
		run: (processes) => sjf(processes),
		ready: (processes) => sjfReadyOrder(processes),
	},
	srtf: {
		run: (processes) => srtf(processes),
		ready: (processes) => srtfReadyOrder(processes),
	},
	priority: {
		run: (processes, { priorityPreemptive }) =>
			priority(processes, priorityPreemptive),
		ready: (processes) => priorityReadyOrder(processes),
	},
	"round-robin": {
		run: (processes, { quantum }) => roundRobin(processes, quantum),
		ready: (processes, { quantum }) => roundRobinReadyOrder(processes, quantum),
	},
};

function safeReady(
	ready: () => ReadyComparatorFactory,
): ReadyComparatorFactory | undefined {
	try {
		return ready();
	} catch {
		return undefined;
	}
}

function failed(slug: string, shortName: string, error: string): ComparisonRow {
	return {
		slug,
		shortName,
		schedule: null,
		summary: null,
		compareReady: undefined,
		error,
	};
}

export const COMPARED_METRICS = [
	"averageTurnaround",
	"averageWaiting",
	"averageResponse",
] as const;

export type ComparedMetric = (typeof COMPARED_METRICS)[number];

const toHundredths = (value: number): number => Math.round(value * 100);

/** Slugs with the lowest value of each metric, ties included; none with fewer than two results. */
export function winners(
	rows: readonly ComparisonRow[],
): Record<ComparedMetric, ReadonlySet<string>> {
	const scored = rows.filter(
		(row): row is ComparisonRow & { summary: ScheduleSummary } =>
			row.summary !== null,
	);
	const pick = (metric: ComparedMetric): ReadonlySet<string> => {
		if (scored.length < 2) return new Set();
		const best = Math.min(
			...scored.map((row) => toHundredths(row.summary[metric])),
		);
		return new Set(
			scored
				.filter((row) => toHundredths(row.summary[metric]) === best)
				.map((row) => row.slug),
		);
	};
	return {
		averageTurnaround: pick("averageTurnaround"),
		averageWaiting: pick("averageWaiting"),
		averageResponse: pick("averageResponse"),
	};
}

export function compareAlgorithms(
	processes: readonly Process[],
	options: CompareOptions,
	include?: ReadonlySet<string>,
): ComparisonRow[] {
	const selected = include
		? ALGORITHMS.filter(({ slug }) => include.has(slug))
		: ALGORITHMS;

	return selected.map(({ slug, shortName }) => {
		const runner = RUNNERS[slug];
		if (!runner) return failed(slug, shortName, `No scheduler for ${slug}.`);
		const { run, ready } = runner;
		try {
			const schedule = run(processes, options);
			return {
				slug,
				shortName,
				schedule,
				summary: summarize(schedule),
				compareReady: ready
					? safeReady(() => ready(processes, options))
					: undefined,
				error: null,
			};
		} catch (failure) {
			if (failure instanceof RangeError)
				return failed(slug, shortName, failure.message);
			throw failure;
		}
	});
}
