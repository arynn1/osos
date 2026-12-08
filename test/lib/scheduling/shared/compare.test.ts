import { describe, expect, it } from "vitest";
import {
	ALGORITHMS,
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import { priority } from "#lib/scheduling/priority/scheduler.ts";
import { roundRobin } from "#lib/scheduling/round-robin/scheduler.ts";
import {
	compareAlgorithms,
	RUNNERS,
	winners,
} from "#lib/scheduling/shared/compare.ts";
import { summarize } from "#lib/scheduling/shared/metrics.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";
import { sjf } from "#lib/scheduling/sjf/scheduler.ts";
import { srtf } from "#lib/scheduling/srtf/scheduler.ts";

const OPTIONS = { quantum: ROUND_ROBIN_QUANTUM, priorityPreemptive: false };

describe("compareAlgorithms", () => {
	it("has a scheduler for every algorithm in the registry", () => {
		expect(Object.keys(RUNNERS).toSorted()).toEqual(
			ALGORITHMS.map((algorithm) => algorithm.slug).toSorted(),
		);
	});

	it("takes each row's short name from the registry", () => {
		expect(
			compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS).map((row) => row.shortName),
		).toEqual(ALGORITHMS.map((algorithm) => algorithm.shortName));
	});

	it("covers all five algorithms in a fixed order", () => {
		const rows = compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS);

		expect(rows.map((row) => row.slug)).toEqual([
			"fcfs",
			"sjf",
			"srtf",
			"priority",
			"round-robin",
		]);
		expect(rows.every((row) => row.error === null)).toBe(true);
	});

	it("reports the averages each algorithm actually produces for the sample workload", () => {
		const bySlug = new Map(
			compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS).map((row) => [
				row.slug,
				row.summary,
			]),
		);

		expect(bySlug.get("fcfs")?.averageTurnaround).toBeCloseTo(7.4);
		expect(bySlug.get("fcfs")?.averageWaiting).toBeCloseTo(4.6);
		expect(bySlug.get("fcfs")?.averageResponse).toBeCloseTo(4.6);

		expect(bySlug.get("sjf")?.averageTurnaround).toBeCloseTo(6.8);
		expect(bySlug.get("sjf")?.averageWaiting).toBeCloseTo(4.0);
		expect(bySlug.get("sjf")?.averageResponse).toBeCloseTo(4.0);

		expect(bySlug.get("srtf")?.averageTurnaround).toBeCloseTo(5.8);
		expect(bySlug.get("srtf")?.averageWaiting).toBeCloseTo(3.0);
		expect(bySlug.get("srtf")?.averageResponse).toBeCloseTo(1.0);

		expect(bySlug.get("priority")?.averageTurnaround).toBeCloseTo(7.6);
		expect(bySlug.get("priority")?.averageWaiting).toBeCloseTo(4.8);
		expect(bySlug.get("priority")?.averageResponse).toBeCloseTo(4.8);

		expect(bySlug.get("round-robin")?.averageTurnaround).toBeCloseTo(8.6);
		expect(bySlug.get("round-robin")?.averageWaiting).toBeCloseTo(5.8);
		expect(bySlug.get("round-robin")?.averageResponse).toBeCloseTo(2.4);
	});

	it("uses the preemptive flag for priority scheduling", () => {
		const nonPreemptive = compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS).find(
			(row) => row.slug === "priority",
		);
		const preemptive = compareAlgorithms(SAMPLE_WORKLOAD, {
			...OPTIONS,
			priorityPreemptive: true,
		}).find((row) => row.slug === "priority");

		expect(nonPreemptive?.summary?.averageWaiting).not.toBeCloseTo(
			preemptive?.summary?.averageWaiting ?? Number.NaN,
		);
	});

	it("uses the quantum for round robin", () => {
		const quantum2 = compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS).find(
			(row) => row.slug === "round-robin",
		);
		const quantum100 = compareAlgorithms(SAMPLE_WORKLOAD, {
			...OPTIONS,
			quantum: 100,
		}).find((row) => row.slug === "round-robin");

		expect(quantum2?.summary?.averageWaiting).toBeCloseTo(5.8);
		expect(quantum100?.summary?.averageWaiting).toBeCloseTo(4.6);
	});

	it("reports an error instead of throwing when a process has no priority", () => {
		const rows = compareAlgorithms(
			[{ id: "A", arrival: 0, burst: 1 }],
			OPTIONS,
		);
		const priorityRow = rows.find((row) => row.slug === "priority");

		expect(priorityRow?.summary).toBeNull();
		expect(priorityRow?.error).toMatch(/priority/i);
		expect(rows.find((row) => row.slug === "fcfs")?.summary).not.toBeNull();
	});

	it("returns empty summaries for no processes", () => {
		const rows = compareAlgorithms([], OPTIONS);

		expect(
			rows.every(
				(row) =>
					row.summary?.averageWaiting === 0 &&
					row.summary?.averageTurnaround === 0,
			),
		).toBe(true);
	});

	it("only runs the algorithms named in the include set", () => {
		const rows = compareAlgorithms(
			SAMPLE_WORKLOAD,
			OPTIONS,
			new Set(["sjf", "round-robin"]),
		);

		expect(rows.map((row) => row.slug)).toEqual(["sjf", "round-robin"]);
	});

	it("returns nothing when the include set is empty", () => {
		expect(compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS, new Set())).toEqual([]);
	});

	describe("matches calling each scheduler directly", () => {
		const workloads: Record<string, readonly Process[]> = {
			"the sample workload": SAMPLE_WORKLOAD,
			"simultaneous arrivals": [
				{ id: "A", arrival: 0, burst: 4, priority: 2 },
				{ id: "B", arrival: 0, burst: 2, priority: 1 },
				{ id: "C", arrival: 0, burst: 6, priority: 3 },
			],
			"a single process": [{ id: "A", arrival: 3, burst: 5, priority: 1 }],
			"a gap before the next arrival": [
				{ id: "A", arrival: 0, burst: 1, priority: 1 },
				{ id: "B", arrival: 10, burst: 3, priority: 2 },
			],
			"equal priorities and bursts": [
				{ id: "A", arrival: 0, burst: 3, priority: 2 },
				{ id: "B", arrival: 0, burst: 3, priority: 2 },
				{ id: "C", arrival: 1, burst: 3, priority: 2 },
			],
		};

		it.each(Object.entries(workloads))("for %s", (_, processes) => {
			const rows = compareAlgorithms(processes, {
				quantum: 3,
				priorityPreemptive: true,
			});
			const bySlug = new Map(rows.map((row) => [row.slug, row]));

			expect(bySlug.get("fcfs")?.schedule).toEqual(fcfs(processes));
			expect(bySlug.get("sjf")?.schedule).toEqual(sjf(processes));
			expect(bySlug.get("srtf")?.schedule).toEqual(srtf(processes));
			expect(bySlug.get("priority")?.schedule).toEqual(
				priority(processes, true),
			);
			expect(bySlug.get("round-robin")?.schedule).toEqual(
				roundRobin(processes, 3),
			);

			for (const [slug, expected] of [
				["fcfs", fcfs(processes)],
				["sjf", sjf(processes)],
				["srtf", srtf(processes)],
				["priority", priority(processes, true)],
				["round-robin", roundRobin(processes, 3)],
			] as const) {
				expect(bySlug.get(slug)?.summary).toEqual(summarize(expected));
			}
		});
	});
});

describe("winners", () => {
	it("picks the lowest value of each metric", () => {
		const best = winners(compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS));

		expect([...best.averageTurnaround]).toEqual(["srtf"]);
		expect([...best.averageWaiting]).toEqual(["srtf"]);
		expect([...best.averageResponse]).toEqual(["srtf"]);
	});

	it("marks every algorithm that ties for the lowest value", () => {
		const best = winners(
			compareAlgorithms(
				SAMPLE_WORKLOAD,
				{ ...OPTIONS, quantum: 100 },
				new Set(["fcfs", "round-robin"]),
			),
		);

		expect(best.averageWaiting).toEqual(new Set(["fcfs", "round-robin"]));
	});

	it("skips rows that failed to schedule", () => {
		const best = winners(
			compareAlgorithms(
				[
					{ id: "A", arrival: 0, burst: 3 },
					{ id: "B", arrival: 1, burst: 1 },
				],
				OPTIONS,
				new Set(["fcfs", "sjf", "priority"]),
			),
		);

		expect(best.averageWaiting.has("priority")).toBe(false);
		expect(best.averageWaiting.size).toBeGreaterThan(0);
	});

	it("marks nothing with fewer than two results", () => {
		const best = winners(
			compareAlgorithms(SAMPLE_WORKLOAD, OPTIONS, new Set(["fcfs"])),
		);

		expect(best.averageWaiting.size).toBe(0);
	});
});
