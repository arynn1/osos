import { describe, expect, it } from "vitest";
import {
	findAlgorithm,
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import {
	readyOrder,
	roundRobin,
} from "#lib/scheduling/round-robin/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

const runs = (processes: readonly Process[], quantum: number) =>
	roundRobin(processes, quantum).segments.map((segment) =>
		segment.kind === "run"
			? [segment.process, segment.start, segment.end]
			: ["idle", segment.start, segment.end],
	);

describe("roundRobin", () => {
	it("cycles the ready queue, giving each process a fixed slice", () => {
		expect(runs(SAMPLE_WORKLOAD, ROUND_ROBIN_QUANTUM)).toEqual([
			["P1", 0, 2],
			["P2", 2, 4],
			["P3", 4, 5],
			["P1", 5, 7],
			["P4", 7, 9],
			["P5", 9, 11],
			["P2", 11, 12],
			["P1", 12, 13],
			["P5", 13, 14],
		]);
	});

	it("matches the hand-traced round robin preview timeline", () => {
		const traced = findAlgorithm("round-robin")?.preview.map(
			({ process, start, end }) => [process, start, end],
		);

		expect(runs(SAMPLE_WORKLOAD, ROUND_ROBIN_QUANTUM)).toEqual(traced);
	});

	it("reports per-process times in input order", () => {
		const { results } = roundRobin(SAMPLE_WORKLOAD, ROUND_ROBIN_QUANTUM);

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
				completion: 13,
				turnaround: 13,
				waiting: 8,
				response: 0,
			},
			{
				id: "P2",
				start: 2,
				completion: 12,
				turnaround: 11,
				waiting: 8,
				response: 1,
			},
			{
				id: "P3",
				start: 4,
				completion: 5,
				turnaround: 3,
				waiting: 2,
				response: 2,
			},
			{
				id: "P4",
				start: 7,
				completion: 9,
				turnaround: 6,
				waiting: 4,
				response: 4,
			},
			{
				id: "P5",
				start: 9,
				completion: 14,
				turnaround: 10,
				waiting: 7,
				response: 5,
			},
		]);
	});

	it("lets a process that arrives mid-slice run before the interrupted one is resumed", () => {
		expect(
			runs(
				[
					{ id: "P1", arrival: 0, burst: 5 },
					{ id: "P2", arrival: 2, burst: 1 },
				],
				3,
			),
		).toEqual([
			["P1", 0, 3],
			["P2", 3, 4],
			["P1", 4, 6],
		]);
	});

	it("behaves like fcfs when the quantum is larger than every burst", () => {
		expect(roundRobin(SAMPLE_WORKLOAD, 100)).toEqual(fcfs(SAMPLE_WORKLOAD));
	});

	it("behaves like fcfs when the quantum is 0 (no limit)", () => {
		expect(roundRobin(SAMPLE_WORKLOAD, 0)).toEqual(fcfs(SAMPLE_WORKLOAD));
	});

	it("idles the CPU until the next process arrives", () => {
		expect(
			runs(
				[
					{ id: "A", arrival: 2, burst: 2 },
					{ id: "B", arrival: 7, burst: 3 },
				],
				5,
			),
		).toEqual([
			["idle", 0, 2],
			["A", 2, 4],
			["idle", 4, 7],
			["B", 7, 10],
		]);
	});

	it("returns an empty schedule for no processes", () => {
		expect(roundRobin([], 2)).toEqual({ segments: [], results: [] });
	});

	it.each([
		["a negative quantum", -1],
		["NaN", Number.NaN],
		["Infinity", Number.POSITIVE_INFINITY],
	])("rejects %s", (_, quantum) => {
		expect(() => roundRobin(SAMPLE_WORKLOAD, quantum)).toThrow(RangeError);
	});

	describe("readyOrder", () => {
		it("orders ready ids by when they last joined the queue", () => {
			const schedule = roundRobin(SAMPLE_WORKLOAD, ROUND_ROBIN_QUANTUM);
			const order = readyOrder(SAMPLE_WORKLOAD, ROUND_ROBIN_QUANTUM)(
				4,
				schedule,
			);
			const candidates = schedule.results.filter(({ id }) =>
				["P1", "P2", "P4", "P5"].includes(id),
			);

			expect(candidates.toSorted(order).map(({ id }) => id)).toEqual([
				"P1",
				"P4",
				"P5",
				"P2",
			]);
		});

		it("breaks a tie between a new arrival and a just-interrupted process in the arrival's favor", () => {
			const schedule = roundRobin(SAMPLE_WORKLOAD, ROUND_ROBIN_QUANTUM);
			const order = readyOrder(SAMPLE_WORKLOAD, ROUND_ROBIN_QUANTUM)(
				4,
				schedule,
			);
			const p5 = schedule.results.find(({ id }) => id === "P5");
			const p2 = schedule.results.find(({ id }) => id === "P2");
			if (!p5 || !p2) throw new Error("Missing sample process results");

			expect(order(p5, p2)).toBeLessThan(0);
		});
	});
});
