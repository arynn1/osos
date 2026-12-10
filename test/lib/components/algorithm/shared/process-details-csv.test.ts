import { describe, expect, it } from "vitest";
import {
	processDetailsCsv,
	processDetailsFilename,
} from "#lib/components/algorithm/shared/process-details-csv.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

describe("processDetailsCsv", () => {
	const processes: Process[] = [
		{ id: "P1", arrival: 0, burst: 3, priority: 2 },
		{ id: "P2", arrival: 1, burst: 2 },
	];

	it("exports only the visible process fields", () => {
		expect(processDetailsCsv(processes, false)).toBe(
			"Type,Name,Arrival,Burst,Average Turnaround,Average Waiting,Average Response\n" +
				"Process,P1,0,3,,,\n" +
				"Process,P2,1,2,,,",
		);
	});

	it("includes priority when it is visible", () => {
		expect(processDetailsCsv(processes, true)).toBe(
			"Type,Name,Arrival,Burst,Priority,Average Turnaround,Average Waiting,Average Response\n" +
				"Process,P1,0,3,2,,,\n" +
				"Process,P2,1,2,1,,,",
		);
	});

	it("includes average metrics for each selected algorithm", () => {
		expect(
			processDetailsCsv(processes, false, [
				{
					algorithm: "FCFS",
					turnaround: 7.4,
					waiting: 5.2,
					response: 2,
				},
				{
					algorithm: "SJF",
					turnaround: 6.25,
					waiting: 4.25,
					response: 1.5,
				},
			]),
		).toBe(
			"Type,Name,Arrival,Burst,Average Turnaround,Average Waiting,Average Response\n" +
				"Process,P1,0,3,,,\n" +
				"Process,P2,1,2,,,\n" +
				"Average,FCFS,,,7.40,5.20,2.00\n" +
				"Average,SJF,,,6.25,4.25,1.50",
		);
	});

	it("escapes process ids containing CSV delimiters", () => {
		expect(
			processDetailsCsv([{ id: 'P,"1"', arrival: 0, burst: 3 }], false),
		).toBe(
			"Type,Name,Arrival,Burst,Average Turnaround,Average Waiting,Average Response\n" +
				'Process,"P,""1""",0,3,,,',
		);
	});

	it("uses the comparison process filename convention", () => {
		expect(
			processDetailsFilename(
				processes,
				["FCFS", "RR"],
				new Date(2026, 11, 9, 1, 46, 6),
			),
		).toBe("comparison-fcfs-rr-processes-2026-12-09_01-46-06.csv");
	});

	it("requires at least one process", () => {
		expect(() => processDetailsCsv([], false)).toThrow(
			"Cannot export process details without a process.",
		);
		expect(() => processDetailsFilename([], [])).toThrow(
			"Cannot export process details without a process.",
		);
	});
});
