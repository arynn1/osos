import { describe, expect, it } from "vitest";
import { findAlgorithm, SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { priority, readyOrder } from "#lib/scheduling/priority/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

const runs = (processes: readonly Process[], preemptive: boolean) =>
	priority(processes, preemptive).segments.map((segment) =>
		segment.kind === "run"
			? [segment.process, segment.start, segment.end]
			: ["idle", segment.start, segment.end],
	);

describe("priority", () => {
	it("runs the highest-priority ready process to completion when non-preemptive", () => {
		expect(runs(SAMPLE_WORKLOAD, false)).toEqual([
			["P1", 0, 5],
			["P2", 5, 8],
			["P4", 8, 10],
			["P3", 10, 11],
			["P5", 11, 14],
		]);
	});

	it("matches the hand-traced priority preview timeline in non-preemptive mode", () => {
		const traced = findAlgorithm("priority")?.preview.map(
			({ process, start, end }) => [process, start, end],
		);

		expect(runs(SAMPLE_WORKLOAD, false)).toEqual(traced);
	});

	it("preempts the running process when a higher-priority process arrives", () => {
		expect(runs(SAMPLE_WORKLOAD, true)).toEqual([
			["P1", 0, 1],
			["P2", 1, 4],
			["P4", 4, 6],
			["P1", 6, 10],
			["P3", 10, 11],
			["P5", 11, 14],
		]);
	});

	it("reports per-process times in input order for preemptive mode", () => {
		const { results } = priority(SAMPLE_WORKLOAD, true);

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
				completion: 10,
				turnaround: 10,
				waiting: 5,
				response: 0,
			},
			{
				id: "P2",
				start: 1,
				completion: 4,
				turnaround: 3,
				waiting: 0,
				response: 0,
			},
			{
				id: "P3",
				start: 10,
				completion: 11,
				turnaround: 9,
				waiting: 8,
				response: 8,
			},
			{
				id: "P4",
				start: 4,
				completion: 6,
				turnaround: 3,
				waiting: 1,
				response: 1,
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
			runs(
				[
					{ id: "A", arrival: 2, burst: 2, priority: 2 },
					{ id: "B", arrival: 7, burst: 3, priority: 1 },
				],
				true,
			),
		).toEqual([
			["idle", 0, 2],
			["A", 2, 4],
			["idle", 4, 7],
			["B", 7, 10],
		]);
	});

	it("breaks equal-priority ties by arrival order, then input order", () => {
		expect(
			runs(
				[
					{ id: "B", arrival: 0, burst: 2, priority: 2 },
					{ id: "A", arrival: 0, burst: 1, priority: 2 },
					{ id: "C", arrival: 1, burst: 1, priority: 2 },
				],
				true,
			),
		).toEqual([
			["B", 0, 2],
			["A", 2, 3],
			["C", 3, 4],
		]);
	});

	it("returns an empty schedule for no processes", () => {
		expect(priority([], false)).toEqual({ segments: [], results: [] });
		expect(priority([], true)).toEqual({ segments: [], results: [] });
	});

	it.each([
		["missing priority", [{ id: "A", arrival: 0, burst: 1 }]],
		["zero priority", [{ id: "A", arrival: 0, burst: 1, priority: 0 }]],
		["negative priority", [{ id: "A", arrival: 0, burst: 1, priority: -2 }]],
		[
			"non-finite priority",
			[{ id: "A", arrival: 0, burst: 1, priority: Number.NaN }],
		],
		["negative arrival", [{ id: "A", arrival: -1, burst: 1, priority: 1 }]],
		["zero burst", [{ id: "A", arrival: 0, burst: 0, priority: 1 }]],
		[
			"duplicate ids",
			[
				{ id: "A", arrival: 0, burst: 1, priority: 1 },
				{ id: "A", arrival: 1, burst: 1, priority: 2 },
			],
		],
	])("rejects %s", (_, processes) => {
		expect(() => priority(processes, false)).toThrow(RangeError);
	});

	it("orders ready ids by priority, then arrival, then input order", () => {
		const processes = [
			{ id: "D", arrival: 3, burst: 1, priority: 1 },
			{ id: "B", arrival: 0, burst: 1, priority: 2 },
			{ id: "C", arrival: 1, burst: 1, priority: 2 },
			{ id: "A", arrival: 0, burst: 1, priority: 2 },
		];
		const schedule = priority(processes, false);

		expect(
			schedule.results
				.toSorted(readyOrder(processes)(0, schedule))
				.map(({ id }) => id),
		).toEqual(["D", "B", "A", "C"]);
	});
});
