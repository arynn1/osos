import { describe, expect, it } from "vitest";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import {
	averageResults,
	summarize,
	summarizeAt,
} from "#lib/scheduling/shared/metrics.ts";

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

	describe("summarizeAt", () => {
		const schedule = fcfs(SAMPLE_WORKLOAD);
		const end = schedule.segments.at(-1)?.end ?? 0;

		it("matches the final summary at the end of the schedule", () => {
			const final = summarize(schedule);
			const atEnd = summarizeAt(schedule, end);

			expect(atEnd.done).toBe(SAMPLE_WORKLOAD.length);
			expect(atEnd.averageTurnaround).toBeCloseTo(final.averageTurnaround);
			expect(atEnd.averageWaiting).toBeCloseTo(final.averageWaiting);
			expect(atEnd.averageResponse).toBeCloseTo(final.averageResponse);
			expect(atEnd.utilization).toBeCloseTo(final.utilization);
		});

		it("averages only the processes known by the given time", () => {
			const time = 6;
			const finished = schedule.results.filter(
				({ completion }) => completion <= time,
			);
			const started = schedule.results.filter(({ start }) => start <= time);
			const summary = summarizeAt(schedule, time);

			expect(summary.done).toBe(finished.length);
			expect(summary.averageTurnaround).toBeCloseTo(
				averageResults(finished).turnaround,
			);
			expect(summary.averageResponse).toBeCloseTo(
				averageResults(started).response,
			);
		});

		it("leaves metrics undefined when nothing counts towards them", () => {
			expect(summarizeAt(schedule, 0)).toMatchObject({
				done: 0,
				averageTurnaround: undefined,
				averageWaiting: undefined,
				utilization: undefined,
			});
		});

		it("stops counting time once the schedule has ended", () => {
			expect(summarizeAt(schedule, end + 10).utilization).toBeCloseTo(
				summarize(schedule).utilization,
			);
		});

		it("counts only busy time up to the given time", () => {
			const idleFirst = {
				segments: [
					{ kind: "idle" as const, start: 0, end: 2 },
					{ kind: "run" as const, process: "P1", start: 2, end: 6 },
				],
				results: [],
			};

			expect(summarizeAt(idleFirst, 4).utilization).toBeCloseTo(0.5);
		});
	});
});
