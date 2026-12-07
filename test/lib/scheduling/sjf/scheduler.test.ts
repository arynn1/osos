import { describe, expect, it } from "vitest";
import { findAlgorithm, SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { snapshotAt } from "#lib/scheduling/shared/snapshot.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";
import { readyOrder, sjf } from "#lib/scheduling/sjf/scheduler.ts";

const runs = (processes: readonly Process[]) =>
	sjf(processes).segments.map((segment) =>
		segment.kind === "run"
			? [segment.process, segment.start, segment.end]
			: ["idle", segment.start, segment.end],
	);

describe("sjf", () => {
	it("matches the sample workload preview", () => {
		expect(runs(SAMPLE_WORKLOAD)).toEqual([
			["P1", 0, 5],
			["P3", 5, 6],
			["P4", 6, 8],
			["P2", 8, 11],
			["P5", 11, 14],
		]);

		expect(runs(SAMPLE_WORKLOAD)).toEqual(
			findAlgorithm("sjf")?.preview.map(({ process, start, end }) => [
				process,
				start,
				end,
			]),
		);
	});

	it("runs a process to completion when a shorter job arrives", () => {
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

	it("breaks equal-burst ties by arrival then input order", () => {
		expect(
			runs([
				{ id: "Blocker", arrival: 0, burst: 4 },
				{ id: "Later", arrival: 3, burst: 1 },
				{ id: "First", arrival: 1, burst: 1 },
				{ id: "Second", arrival: 1, burst: 1 },
			]),
		).toEqual([
			["Blocker", 0, 4],
			["First", 4, 5],
			["Second", 5, 6],
			["Later", 6, 7],
		]);
	});

	it("idles until the next process arrives", () => {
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

	it("reports completion, turnaround, waiting, and response times", () => {
		const { results } = sjf(SAMPLE_WORKLOAD);

		expect(
			results.map(({ id, completion, turnaround, waiting, response }) => ({
				id,
				completion,
				turnaround,
				waiting,
				response,
			})),
		).toEqual([
			{
				id: "P1",
				completion: 5,
				turnaround: 5,
				waiting: 0,
				response: 0,
			},
			{
				id: "P2",
				completion: 11,
				turnaround: 10,
				waiting: 7,
				response: 7,
			},
			{
				id: "P3",
				completion: 6,
				turnaround: 4,
				waiting: 3,
				response: 3,
			},
			{
				id: "P4",
				completion: 8,
				turnaround: 5,
				waiting: 3,
				response: 3,
			},
			{
				id: "P5",
				completion: 14,
				turnaround: 10,
				waiting: 7,
				response: 7,
			},
		]);
	});

	it("orders ready processes by burst, arrival, then input order", () => {
		const processes = [
			{ id: "Blocker", arrival: 0, burst: 4 },
			{ id: "Later", arrival: 2, burst: 1 },
			{ id: "First", arrival: 1, burst: 1 },
			{ id: "Second", arrival: 1, burst: 1 },
		];
		const schedule = sjf(processes);

		expect(snapshotAt(schedule, 0.5, readyOrder(processes)).ready).toEqual([]);
		expect(snapshotAt(schedule, 2, readyOrder(processes)).ready).toEqual([
			"First",
			"Second",
			"Later",
		]);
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
