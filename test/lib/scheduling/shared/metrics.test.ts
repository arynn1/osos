import { describe, expect, it } from "vitest";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import { averageResults, summarize } from "#lib/scheduling/shared/metrics.ts";

describe("summarize", () => {
	it("averages the sample workload under fcfs", () => {
		const summary = summarize(fcfs(SAMPLE_WORKLOAD));

		expect(summary.averageWaiting).toBeCloseTo(4.6);
		expect(summary.averageTurnaround).toBeCloseTo(7.4);
		expect(summary.averageResponse).toBeCloseTo(4.6);
		expect(summary.makespan).toBe(14);
		expect(summary.utilization).toBe(1);
		expect(summary.throughput).toBeCloseTo(5 / 14);
	});

	it("counts idle time against utilization", () => {
		const summary = summarize(
			fcfs([
				{ id: "A", arrival: 0, burst: 2 },
				{ id: "B", arrival: 6, burst: 2 },
			]),
		);

		expect(summary.makespan).toBe(8);
		expect(summary.utilization).toBe(0.5);
	});

	it("reports zeros for an empty schedule", () => {
		expect(summarize(fcfs([]))).toEqual({
			averageWaiting: 0,
			averageTurnaround: 0,
			averageResponse: 0,
			makespan: 0,
			utilization: 0,
			throughput: 0,
		});
	});

	describe("averageResults", () => {
		it("averages turnaround, waiting and response across results", () => {
			const { results } = fcfs(SAMPLE_WORKLOAD);

			expect(averageResults(results)).toEqual({
				turnaround: 7.4,
				waiting: 4.6,
				response: 4.6,
			});
		});

		it("returns zero averages when there are no results", () => {
			expect(averageResults([])).toEqual({
				turnaround: 0,
				waiting: 0,
				response: 0,
			});
		});
	});
});
