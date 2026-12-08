import Papa from "papaparse";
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
	it("exports table results and averages without status", () => {
		const csv = resultsCsv(processes, results, false);

		expect(Papa.parse(csv).data).toEqual([
			[
				"Process",
				"Arrival",
				"Burst",
				"Start",
				"Completion",
				"Turnaround",
				"Waiting",
			],
			["P1", "0", "3", "0", "3", "3", "0"],
			["P2", "1", "2", "3", "5", "4", "2"],
			["Average", "", "", "", "", "3.50", "1.00"],
		]);
	});

	it("includes priority when the table shows it", () => {
		const csv = resultsCsv(
			processes.map((process) => ({ ...process, priority: 2 })),
			results,
			true,
		);

		expect(Papa.parse(csv).data[0]).toEqual([
			"Process",
			"Arrival",
			"Burst",
			"Priority",
			"Start",
			"Completion",
			"Turnaround",
			"Waiting",
		]);
		expect(Papa.parse(csv).data[1]).toEqual([
			"P1",
			"0",
			"3",
			"2",
			"0",
			"3",
			"3",
			"0",
		]);
		expect(Papa.parse(csv).data[3]).toEqual([
			"Average",
			"",
			"",
			"",
			"",
			"",
			"3.50",
			"1.00",
		]);
	});

	it("rejects incomplete results", () => {
		expect(() => resultsCsv(processes, results.slice(0, 1), false)).toThrow(
			"Cannot export results until every process has finished.",
		);
	});

	it("names exports with the algorithm and local export date and time", () => {
		expect(
			resultsFilename("round-robin", new Date(2026, 11, 9, 1, 46, 6)),
		).toBe("round-robin-results-2026-12-09_01-46-06.csv");
	});
});
