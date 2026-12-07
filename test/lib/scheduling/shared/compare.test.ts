import { describe, expect, it } from "vitest";
import {
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import { compareAlgorithms } from "#lib/scheduling/shared/compare.ts";

const OPTIONS = { quantum: ROUND_ROBIN_QUANTUM, priorityPreemptive: false };

describe("compareAlgorithms", () => {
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
});
