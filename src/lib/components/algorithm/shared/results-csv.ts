import { averageResults } from "#lib/scheduling/shared/metrics.ts";
import type { ProcessStatus } from "#lib/scheduling/shared/snapshot.ts";
import type { Process, ProcessResult } from "#lib/scheduling/shared/types.ts";
import { exportFilename } from "./export-filename.ts";

export function resultsCsv(
	processes: readonly Process[],
	results: readonly ProcessResult[],
	showPriority: boolean,
	currentTime: number,
	statuses?: ReadonlyMap<string, ProcessStatus>,
): string {
	if (results.length !== processes.length)
		throw new Error("Cannot export results without every scheduled process.");

	const resultsById = new Map(results.map((result) => [result.id, result]));
	const fields = [
		"Process",
		"Arrival",
		"Burst",
		...(showPriority ? ["Priority"] : []),
		"Status",
		"Start",
		"Completion",
		"Turnaround",
		"Waiting",
		"Response",
	];
	const rows = processes.map((process) => {
		const result = resultsById.get(process.id);
		if (!result)
			throw new Error(
				`Cannot export results for missing process ${process.id}.`,
			);

		const started = result.start <= currentTime;
		const finished = result.completion <= currentTime;
		return [
			process.id,
			result.arrival,
			result.burst,
			...(showPriority ? [process.priority ?? 1] : []),
			statuses?.get(process.id) ?? "",
			started ? result.start : "",
			finished ? result.completion : "",
			finished ? result.turnaround : "",
			started ? result.waiting : "",
			started ? result.response : "",
		];
	});

	if (results.every((result) => result.completion <= currentTime)) {
		const averages = averageResults(results);
		rows.push([
			"Average",
			"",
			"",
			...(showPriority ? [""] : []),
			"",
			"",
			"",
			averages.turnaround.toFixed(2),
			averages.waiting.toFixed(2),
			averages.response.toFixed(2),
		]);
	}

	return [["Current time", currentTime], fields, ...rows]
		.map((row) => row.join(","))
		.join("\n");
}

export function resultsFilename(
	algorithm: string,
	exportedAt = new Date(),
	quantum?: number,
): string {
	return exportFilename(algorithm, "results", "csv", exportedAt, quantum);
}
