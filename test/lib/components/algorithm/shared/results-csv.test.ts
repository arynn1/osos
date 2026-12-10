import { describe, expect, it } from "vitest";
import {
	resultsCsv,
	resultsFilename,
} from "#lib/components/algorithm/shared/results-csv.ts";
import type { Process, ProcessResult } from "#lib/scheduling/shared/types.ts";

const processes: Process[] = [
	{ id: "P1", arrival: 0, burst: 3 },
	{ id: "P2", arrival: 1, burst: 2 },
];

const results: ProcessResult[] = [
	{
		id: "P1",
		arrival: 0,
		burst: 3,
		start: 0,
		completion: 3,
		turnaround: 3,
		waiting: 0,
		response: 0,
	},
	{
		id: "P2",
		arrival: 1,
		burst: 2,
		start: 3,
		completion: 5,
		turnaround: 4,
		waiting: 2,
		response: 2,
	},
];

describe("resultsCsv", () => {
	it("exports table results, timestamp, status column, and final averages including response", () => {
		const csv = resultsCsv(processes, results, false, 5);

		expect(csv).toBe(
			"Current time,5\n" +
				"Process,Arrival,Burst,Status,Start,Completion,Turnaround,Waiting,Response\n" +
				"P1,0,3,,0,3,3,0,0\n" +
				"P2,1,2,,3,5,4,2,2\n" +
				"Average,,,,,,3.50,1.00,1.00",
		);
	});

	it("includes priority when the table shows it", () => {
		const csv = resultsCsv(
			processes.map((process) => ({ ...process, priority: 2 })),
			results,
			true,
			5,
		);

		expect(csv).toBe(
			"Current time,5\n" +
				"Process,Arrival,Burst,Priority,Status,Start,Completion,Turnaround,Waiting,Response\n" +
				"P1,0,3,2,,0,3,3,0,0\n" +
				"P2,1,2,2,,3,5,4,2,2\n" +
				"Average,,,,,,,3.50,1.00,1.00",
		);
	});

	it("exports current statuses and only output values known by that time", () => {
		const csv = resultsCsv(
			processes,
			results,
			false,
			2,
			new Map([
				["P1", "running"],
				["P2", "ready"],
			]),
		);

		expect(csv).toBe(
			"Current time,2\n" +
				"Process,Arrival,Burst,Status,Start,Completion,Turnaround,Waiting,Response\n" +
				"P1,0,3,running,0,,,0,0\n" +
				"P2,1,2,ready,,,,,",
		);
	});

	it("rejects results missing a scheduled process", () => {
		expect(() => resultsCsv(processes, results.slice(0, 1), false, 5)).toThrow(
			"Cannot export results without every scheduled process.",
		);
	});

	it("names exports with the algorithm and local export date and time", () => {
		expect(
			resultsFilename("round-robin", new Date(2026, 11, 9, 1, 46, 6)),
		).toBe("round-robin-results-2026-12-09_01-46-06.csv");
	});

	it("includes the Round Robin quantum when provided", () => {
		const exportedAt = new Date(2026, 11, 9, 1, 46, 6);

		expect(resultsFilename("round-robin", exportedAt, 2)).toBe(
			"round-robin-q2-results-2026-12-09_01-46-06.csv",
		);
		expect(resultsFilename("round-robin", exportedAt, 0)).toBe(
			"round-robin-q0-results-2026-12-09_01-46-06.csv",
		);
	});
});
