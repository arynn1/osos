import { describe, expect, it } from "vitest";
import { exportFilename } from "#lib/components/algorithm/shared/export-filename.ts";

const exportedAt = new Date(2026, 11, 9, 1, 46, 6);

describe("exportFilename", () => {
	it("names a file by algorithm, kind and local export date and time", () => {
		expect(exportFilename("fcfs", "gantt", "png", exportedAt)).toBe(
			"fcfs-gantt-2026-12-09_01-46-06.png",
		);
		expect(exportFilename("round-robin", "results", "csv", exportedAt)).toBe(
			"round-robin-results-2026-12-09_01-46-06.csv",
		);
	});

	it("includes the quantum when given, including zero", () => {
		expect(exportFilename("round-robin", "gantt", "csv", exportedAt, 2)).toBe(
			"round-robin-q2-gantt-2026-12-09_01-46-06.csv",
		);
		expect(exportFilename("round-robin", "results", "csv", exportedAt, 0)).toBe(
			"round-robin-q0-results-2026-12-09_01-46-06.csv",
		);
	});
});
