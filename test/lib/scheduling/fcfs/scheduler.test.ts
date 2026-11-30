import { describe, expect, it } from "vitest";
import { findAlgorithm, SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

const runs = (processes: readonly Process[]) =>
	fcfs(processes).segments.map((segment) =>
		segment.kind === "run"
			? [segment.process, segment.start, segment.end]
			: ["idle", segment.start, segment.end],
	);

describe("fcfs", () => {
	it("runs processes in arrival order, each to completion", () => {
		expect(runs(SAMPLE_WORKLOAD)).toEqual([
			["P1", 0, 5],
			["P2", 5, 8],
			["P3", 8, 9],
			["P4", 9, 11],
			["P5", 11, 14],
		]);
	});

	it("matches the hand-traced lineup timeline", () => {
		const traced = findAlgorithm("fcfs")?.preview.map(
			({ process, start, end }) => [process, start, end],
		);

		expect(runs(SAMPLE_WORKLOAD)).toEqual(traced);
	});

	it("reports per-process times in input order", () => {
		const { results } = fcfs(SAMPLE_WORKLOAD);

		expect(
			results.map(
				({ id, start, completion, turnaround, waiting, response }) => ({
					id,
					start,
					completion,
					turnaround,
					waiting,
					response,
				}),
			),
		).toEqual([
			{
				id: "P1",
				start: 0,
				completion: 5,
				turnaround: 5,
				waiting: 0,
				response: 0,
			},
			{
				id: "P2",
				start: 5,
				completion: 8,
				turnaround: 7,
				waiting: 4,
				response: 4,
			},
			{
				id: "P3",
				start: 8,
				completion: 9,
				turnaround: 7,
				waiting: 6,
				response: 6,
			},
			{
				id: "P4",
				start: 9,
				completion: 11,
				turnaround: 8,
				waiting: 6,
				response: 6,
			},
			{
				id: "P5",
				start: 11,
				completion: 14,
				turnaround: 10,
				waiting: 7,
				response: 7,
			},
		]);
	});

	it("idles the CPU until the next process arrives", () => {
		expect(
			runs([
				{ id: "A", arrival: 2, burst: 2 },
				{ id: "B", arrival: 7, burst: 3 },
			]),
		).toEqual([
			["idle", 0, 2],
			["A", 2, 4],
			["idle", 4, 7],
			["B", 7, 10],
		]);
	});

	it("keeps listed order for simultaneous arrivals", () => {
		expect(
			runs([
				{ id: "B", arrival: 0, burst: 1 },
				{ id: "A", arrival: 0, burst: 1 },
			]),
		).toEqual([
			["B", 0, 1],
			["A", 1, 2],
		]);
	});

	it("orders by arrival regardless of input order", () => {
		const schedule = fcfs([
			{ id: "Late", arrival: 4, burst: 1 },
			{ id: "Early", arrival: 0, burst: 2 },
		]);

		expect(
			schedule.segments.filter((segment) => segment.kind === "run"),
		).toEqual([
			{ kind: "run", process: "Early", start: 0, end: 2 },
			{ kind: "run", process: "Late", start: 4, end: 5 },
		]);
		expect(schedule.results.map(({ id }) => id)).toEqual(["Late", "Early"]);
	});

	it("returns an empty schedule for no processes", () => {
		expect(fcfs([])).toEqual({ segments: [], results: [] });
	});

	it.each([
		["a negative arrival", [{ id: "A", arrival: -1, burst: 1 }]],
		["a non-finite arrival", [{ id: "A", arrival: Number.NaN, burst: 1 }]],
		["a zero burst", [{ id: "A", arrival: 0, burst: 0 }]],
		[
			"an infinite burst",
			[{ id: "A", arrival: 0, burst: Number.POSITIVE_INFINITY }],
		],
		[
			"duplicate ids",
			[
				{ id: "A", arrival: 0, burst: 1 },
				{ id: "A", arrival: 1, burst: 1 },
			],
		],
	])("rejects %s", (_, processes) => {
		expect(() => fcfs(processes)).toThrow(RangeError);
	});
});
