import { describe, expect, it } from "vitest";
import { findAlgorithm, SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";
import { readyOrder, sjf } from "#lib/scheduling/sjf/scheduler.ts";

const runs = (processes: readonly Process[]) =>
	sjf(processes).segments.map((segment) =>
		segment.kind === "run"
			? [segment.process, segment.start, segment.end]
			: ["idle", segment.start, segment.end],
	);

describe("sjf", () => {
	it("matches the sample timeline and reports process times in input order", () => {
		expect(runs(SAMPLE_WORKLOAD)).toEqual([
			["P1", 0, 5],
			["P3", 5, 6],
			["P4", 6, 8],
			["P2", 8, 11],
			["P5", 11, 14],
		]);
		expect(
			sjf(SAMPLE_WORKLOAD).results.map(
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
				start: 8,
				completion: 11,
				turnaround: 10,
				waiting: 7,
				response: 7,
			},
			{
				id: "P3",
				start: 5,
				completion: 6,
				turnaround: 4,
				waiting: 3,
				response: 3,
			},
			{
				id: "P4",
				start: 6,
				completion: 8,
				turnaround: 5,
				waiting: 3,
				response: 3,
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

		const preview = findAlgorithm("sjf")?.preview.map(
			({ process, start, end }) => [process, start, end],
		);
		expect(runs(SAMPLE_WORKLOAD)).toEqual(preview);
	});

	it("does not interrupt a running process when a shorter job arrives", () => {
		expect(
			runs([
				{ id: "A", arrival: 0, burst: 5 },
				{ id: "B", arrival: 1, burst: 1 },
			]),
		).toEqual([
			["A", 0, 5],
			["B", 5, 6],
		]);
	});

	it("breaks equal-burst ties by input order, not arrival order", () => {
		expect(
			runs([
				{ id: "Blocker", arrival: 0, burst: 4 },
				{ id: "First", arrival: 2, burst: 1 },
				{ id: "Earlier arrival", arrival: 1, burst: 1 },
			]),
		).toEqual([
			["Blocker", 0, 4],
			["First", 4, 5],
			["Earlier arrival", 5, 6],
		]);
	});

	it("records idle segments until the next arrival", () => {
		expect(
			runs([
				{ id: "A", arrival: 2, burst: 1 },
				{ id: "B", arrival: 7, burst: 2 },
			]),
		).toEqual([
			["idle", 0, 2],
			["A", 2, 3],
			["idle", 3, 7],
			["B", 7, 9],
		]);
	});

	it("orders ready queue entries by burst then input order", () => {
		const compare = readyOrder([
			{ id: "Long", arrival: 0, burst: 3 },
			{ id: "First", arrival: 2, burst: 1 },
			{ id: "Second", arrival: 1, burst: 1 },
		]);

		expect(
			[{ id: "Long" }, { id: "Second" }, { id: "First" }].sort(compare),
		).toEqual([{ id: "First" }, { id: "Second" }, { id: "Long" }]);
	});

	it("returns an empty schedule for no processes", () => {
		expect(sjf([])).toEqual({ segments: [], results: [] });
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
		expect(() => sjf(processes)).toThrow(RangeError);
	});
});
