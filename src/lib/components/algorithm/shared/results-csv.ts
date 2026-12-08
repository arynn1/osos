import Papa from "papaparse";
import type { Process, ProcessResult } from "#lib/scheduling/shared/types.ts";

export function resultsCsv(
	processes: readonly Process[],
	results: readonly ProcessResult[],
	showPriority: boolean,
): string {
	if (results.length !== processes.length)
		throw new Error("Cannot export results until every process has finished.");

	const resultsById = new Map(results.map((result) => [result.id, result]));
	const fields = [
		"Process",
		"Arrival",
		"Burst",
		...(showPriority ? ["Priority"] : []),
		"Start",
		"Completion",
		"Turnaround",
		"Waiting",
	];
	const rows = processes.map((process) => {
		const result = resultsById.get(process.id);
		if (!result)
			throw new Error(
				`Cannot export results for missing process ${process.id}.`,
			);

		return [
			process.id,
			result.arrival,
			result.burst,
			...(showPriority ? [process.priority ?? 1] : []),
			result.start,
			result.completion,
			result.turnaround,
			result.waiting,
		];
	});

	const average = (values: readonly number[]): string =>
		(values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2);
	rows.push([
		"Average",
		"",
		"",
		...(showPriority ? [""] : []),
		"",
		"",
		average(results.map((result) => result.turnaround)),
		average(results.map((result) => result.waiting)),
	]);

	return Papa.unparse([fields, ...rows]);
}

export function resultsFilename(
	algorithm: string,
	exportedAt = new Date(),
): string {
	const pad = (value: number): string => String(value).padStart(2, "0");
	const timestamp = [
		`${exportedAt.getFullYear()}-${pad(exportedAt.getMonth() + 1)}-${pad(exportedAt.getDate())}`,
		`${pad(exportedAt.getHours())}-${pad(exportedAt.getMinutes())}-${pad(exportedAt.getSeconds())}`,
	].join("_");

	return `${algorithm}-results-${timestamp}.csv`;
}
