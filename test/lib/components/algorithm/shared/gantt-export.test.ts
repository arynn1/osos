import { describe, expect, it } from "vitest";
import {
	ganttCsv,
	ganttCsvFilename,
} from "#lib/components/algorithm/shared/gantt-csv.ts";
import { ganttFilename } from "#lib/components/algorithm/shared/gantt-export.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";

describe("ganttFilename", () => {
	it("uses the CSV export timestamp format", () => {
		expect(ganttFilename("fcfs", new Date(2026, 11, 9, 1, 46, 6))).toBe(
			"fcfs-gantt-2026-12-09_01-46-06.pdf",
		);
	});

	it("includes the Round Robin quantum", () => {
		expect(
			ganttFilename("round-robin", new Date(2026, 11, 9, 1, 46, 6), 2),
		).toBe("round-robin-q2-gantt-2026-12-09_01-46-06.pdf");
	});
});

describe("ganttCsv", () => {
	it("lays out segments horizontally and records the current playback time", () => {
		const schedule: Schedule = {
			segments: [
				{ kind: "idle", start: 0, end: 2 },
				{ kind: "run", process: "P1", start: 2, end: 5 },
			],
			results: [],
		};

		expect(ganttCsv(schedule, 3.5)).toBe(
			"Current time,3.5\n" +
				"Time,0-2,2-5\n" +
				"Process,Idle,P1\n" +
				"Duration,2,3\n" +
				"Progress,100%,50%",
		);
	});

	it("quotes process names that contain CSV delimiters", () => {
		const schedule: Schedule = {
			segments: [{ kind: "run", process: 'P,"1"', start: 0, end: 1 }],
			results: [],
		};

		expect(ganttCsv(schedule, 0.5)).toBe(
			'Current time,0.5\nTime,0-1\nProcess,"P,""1"""\nDuration,1\nProgress,50%',
		);
	});

	it("uses the CSV timestamp filename format", () => {
		expect(ganttCsvFilename("fcfs", new Date(2026, 11, 9, 1, 46, 6))).toBe(
			"fcfs-gantt-2026-12-09_01-46-06.csv",
		);
	});
});
