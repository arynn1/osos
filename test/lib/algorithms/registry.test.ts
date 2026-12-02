import { describe, expect, it } from "vitest";
import {
	ALGORITHMS,
	findAlgorithm,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import { computeMetrics } from "#lib/algorithms/timeline.ts";

const totalBurst = SAMPLE_WORKLOAD.reduce(
	(sum, process) => sum + process.burst,
	0,
);

describe("algorithm registry", () => {
	it("lists the five covered algorithms in order", () => {
		expect(ALGORITHMS.map((algorithm) => algorithm.shortName)).toEqual([
			"FCFS",
			"SJF",
			"SRTF",
			"Priority",
			"RR",
		]);
	});

	it("uses unique, URL-safe slugs", () => {
		const slugs = ALGORITHMS.map((algorithm) => algorithm.slug);

		expect(new Set(slugs).size).toBe(slugs.length);
		for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
	});

	it("offers priority scheduling in both modes", () => {
		expect(findAlgorithm("priority")?.modes).toEqual([
			"preemptive",
			"non-preemptive",
		]);
	});

	it("finds an algorithm by slug", () => {
		expect(findAlgorithm("round-robin")?.shortName).toBe("RR");
		expect(findAlgorithm("missing")).toBeUndefined();
	});

	describe.each(ALGORITHMS)("$shortName preview", (algorithm) => {
		it("covers the whole workload without gaps", () => {
			expect(algorithm.preview[0]?.start).toBe(0);
			expect(algorithm.preview.at(-1)?.end).toBe(totalBurst);
			algorithm.preview.slice(1).forEach((segment, index) => {
				expect(segment.start).toBe(algorithm.preview[index]?.end);
			});
		});

		it("runs each process for exactly its burst, never before arrival", () => {
			for (const process of SAMPLE_WORKLOAD) {
				const runs = algorithm.preview.filter(
					(segment) => segment.process === process.id,
				);
				const ran = runs.reduce(
					(sum, segment) => sum + segment.end - segment.start,
					0,
				);

				expect(ran).toBe(process.burst);
				expect(
					Math.min(...runs.map((segment) => segment.start)),
				).toBeGreaterThanOrEqual(process.arrival);
			}
		});

		it("never preempts in a non-preemptive algorithm", () => {
			if (algorithm.modes.includes("preemptive")) return;
			const order = algorithm.preview.map((segment) => segment.process);

			expect(new Set(order).size).toBe(order.length);
		});
	});
});

describe("computeMetrics", () => {
	it.each([
		["fcfs", 4.6, 7.4],
		["sjf", 4, 6.8],
		["priority", 4.8, 7.6],
		["round-robin", 5.8, 8.6],
	])(
		"computes %s averages from the sample timeline",
		(slug, waiting, turnaround) => {
			const algorithm = findAlgorithm(slug);
			if (!algorithm) throw new Error(`missing ${slug}`);

			const metrics = computeMetrics(algorithm.preview, SAMPLE_WORKLOAD);

			expect(metrics.averageWaiting).toBeCloseTo(waiting);
			expect(metrics.averageTurnaround).toBeCloseTo(turnaround);
			expect(metrics.makespan).toBe(totalBurst);
		},
	);

	it("counts context switches between different processes", () => {
		const roundRobin = findAlgorithm("round-robin");
		if (!roundRobin) throw new Error("missing round-robin");

		expect(
			computeMetrics(roundRobin.preview, SAMPLE_WORKLOAD).contextSwitches,
		).toBe(8);
	});

	it("rejects a timeline that skips a process", () => {
		expect(() => computeMetrics([], SAMPLE_WORKLOAD)).toThrow("P1 never runs");
	});
});
