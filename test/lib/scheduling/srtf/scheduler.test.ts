import { describe, expect, it } from "vitest";
import { findAlgorithm, SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { snapshotAt } from "#lib/scheduling/shared/snapshot.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";
import { readyOrder, srtf } from "#lib/scheduling/srtf/scheduler.ts";

const runs = (processes: readonly Process[]) =>
	srtf(processes).segments.map((segment) =>
		segment.kind === "run"
			? [segment.process, segment.start, segment.end]
			: ["idle", segment.start, segment.end],
	);

describe("srtf", () => {
	it("preempts for the shortest remaining burst in the sample workload", () => {
		expect(runs(SAMPLE_WORKLOAD)).toEqual([
			["P1", 0, 1],
			["P2", 1, 2],
			["P3", 2, 3],
			["P2", 3, 5],
			["P4", 5, 7],
			["P5", 7, 10],
			["P1", 10, 14],
		]);
	});

	it("matches the hand-traced SRTF preview timeline", () => {
		const traced = findAlgorithm("srtf")?.preview.map(
			({ process, start, end }) => [process, start, end],
		);
		expect(runs(SAMPLE_WORKLOAD)).toEqual(traced);
	});

	it("reports per-process times in input order", () => {
		const { results } = srtf(SAMPLE_WORKLOAD);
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
				completion: 14,
				turnaround: 14,
				waiting: 9,
				response: 0,
			},
			{
				id: "P2",
				start: 1,
				completion: 5,
				turnaround: 4,
				waiting: 1,
				response: 0,
			},
			{
				id: "P3",
				start: 2,
				completion: 3,
				turnaround: 1,
				waiting: 0,
				response: 0,
			},
			{
				id: "P4",
				start: 5,
				completion: 7,
				turnaround: 4,
				waiting: 2,
				response: 2,
			},
			{
				id: "P5",
				start: 7,
				completion: 10,
				turnaround: 6,
				waiting: 3,
				response: 3,
			},
		]);
	});

	it("idles until the next process arrives", () => {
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

	it("breaks remaining-burst ties by arrival and input order", () => {
		expect(
			runs([
				{ id: "B", arrival: 1, burst: 2 },
				{ id: "A", arrival: 0, burst: 2 },
				{ id: "C", arrival: 0, burst: 2 },
			]),
		).toEqual([
			["A", 0, 2],
			["C", 2, 4],
			["B", 4, 6],
		]);
	});

	it("orders ready ids by burst, then arrival, then input order", () => {
		const processes = [
			{ id: "D", arrival: 3, burst: 1 },
			{ id: "B", arrival: 0, burst: 2 },
			{ id: "C", arrival: 1, burst: 2 },
			{ id: "A", arrival: 0, burst: 3 },
		];
		const schedule = srtf(processes);
		expect(
			schedule.results
				.toSorted(readyOrder(processes)(0, schedule))
				.map(({ id }) => id),
		).toEqual(["D", "B", "C", "A"]);
	});

	it("orders ready ids by remaining time at the current schedule time", () => {
		const processes = SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({
			id,
			arrival,
			burst,
		}));
		const schedule = srtf(processes);
		expect(snapshotAt(schedule, 3, readyOrder(processes)).ready).toEqual([
			"P4",
			"P1",
		]);
	});

	it("returns an empty schedule for no processes", () => {
		expect(srtf([])).toEqual({ segments: [], results: [] });
	});

	it.each([
		["negative arrival", [{ id: "A", arrival: -1, burst: 1 }]],
		["zero burst", [{ id: "A", arrival: 0, burst: 0 }]],
		[
			"duplicate ids",
			[
				{ id: "A", arrival: 0, burst: 1 },
				{ id: "A", arrival: 1, burst: 1 },
			],
		],
	])("rejects %s", (_, processes) => {
		expect(() => srtf(processes)).toThrow(RangeError);
	});
});
