import type { Process } from "#lib/scheduling/shared/types.ts";
import { type CsvRow, toCsv } from "./csv.ts";
import { exportFilename } from "./export-filename.ts";

export interface ProcessDetailsAverage {
	algorithm: string;
	turnaround: number;
	waiting: number;
	response: number;
}

export function processDetailsCsv(
	processes: readonly Process[],
	showPriority: boolean,
	averages: readonly ProcessDetailsAverage[] = [],
): string {
	if (processes.length === 0)
		throw new Error("Cannot export process details without a process.");

	const fields = [
		"Type",
		"Name",
		"Arrival",
		"Burst",
		...(showPriority ? ["Priority"] : []),
		"Average Turnaround",
		"Average Waiting",
		"Average Response",
	];
	const rows: CsvRow[] = processes.map((process) => [
		"Process",
		process.id,
		process.arrival,
		process.burst,
		...(showPriority ? [process.priority ?? 1] : []),
		"",
		"",
		"",
	]);
	rows.push(
		...averages.map((average) => [
			"Average",
			average.algorithm,
			"",
			"",
			...(showPriority ? [""] : []),
			average.turnaround.toFixed(2),
			average.waiting.toFixed(2),
			average.response.toFixed(2),
		]),
	);

	return toCsv([fields, ...rows]);
}

export function processDetailsFilename(
	processes: readonly Process[],
	algorithms: readonly string[],
	exportedAt = new Date(),
): string {
	if (processes.length === 0)
		throw new Error("Cannot export process details without a process.");

	const names = algorithms
		.map((name) => name.toLowerCase().replace(/[^a-z0-9_-]+/g, "-"))
		.filter(Boolean)
		.join("-");
	const prefix = names ? `comparison-${names}` : "comparison";
	return exportFilename(prefix, "processes", "csv", exportedAt);
}
