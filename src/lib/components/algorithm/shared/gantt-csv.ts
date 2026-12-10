import type { Schedule } from "#lib/scheduling/shared/types.ts";
import { exportFilename } from "./export-filename.ts";

const csvField = (value: string | number): string => {
	const text = String(value);
	return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function ganttCsv(schedule: Schedule, currentTime: number): string {
	const times = schedule.segments.map(
		(segment) => `${segment.start}-${segment.end}`,
	);
	const processes = schedule.segments.map((segment) =>
		segment.kind === "run" ? segment.process : "Idle",
	);
	const durations = schedule.segments.map(
		(segment) => segment.end - segment.start,
	);
	const progress = schedule.segments.map((segment) => {
		const fraction = Math.min(
			Math.max(
				(currentTime - segment.start) / (segment.end - segment.start),
				0,
			),
			1,
		);
		return `${Number((fraction * 100).toFixed(1))}%`;
	});
	const rows = [
		["Current time", currentTime],
		["Time", ...times],
		["Process", ...processes],
		["Duration", ...durations],
		["Progress", ...progress],
	];

	return rows.map((row) => row.map(csvField).join(",")).join("\n");
}

export function ganttCsvFilename(
	algorithm: string,
	exportedAt = new Date(),
	quantum?: number,
): string {
	return exportFilename(algorithm, "gantt", "csv", exportedAt, quantum);
}
