// Aggregate measures for a computed schedule.
import type { ProcessResult, Schedule, ScheduleSummary } from "./types.ts";

const average = (values: readonly number[]): number =>
	values.length === 0
		? 0
		: values.reduce((sum, value) => sum + value, 0) / values.length;

export interface ResultAverages {
	turnaround: number;
	waiting: number;
	response: number;
}

export function averageResults(
	results: readonly ProcessResult[],
): ResultAverages {
	return {
		turnaround: average(results.map(({ turnaround }) => turnaround)),
		waiting: average(results.map(({ waiting }) => waiting)),
		response: average(results.map(({ response }) => response)),
	};
}

export function summarize({ segments, results }: Schedule): ScheduleSummary {
	const makespan = segments.at(-1)?.end ?? 0;
	const busy = segments.reduce(
		(sum, segment) =>
			segment.kind === "run" ? sum + segment.end - segment.start : sum,
		0,
	);
	const averages = averageResults(results);

	return {
		averageWaiting: averages.waiting,
		averageTurnaround: averages.turnaround,
		averageResponse: averages.response,
		makespan,
		utilization: makespan === 0 ? 0 : busy / makespan,
		throughput: makespan === 0 ? 0 : results.length / makespan,
	};
}

export interface ProgressSummary {
	done: number;
	total: number;
	averageTurnaround?: number;
	averageWaiting?: number;
	averageResponse?: number;
	utilization?: number;
}

export function summarizeAt(
	{ segments, results }: Schedule,
	time: number,
): ProgressSummary {
	const finished = results.filter(({ completion }) => completion <= time);
	const started = results.filter(({ start }) => start <= time);
	const busy = segments.reduce(
		(sum, segment) =>
			segment.kind === "run" && segment.start < time
				? sum + Math.min(segment.end, time) - segment.start
				: sum,
		0,
	);
	const elapsed = Math.min(time, segments.at(-1)?.end ?? 0);
	const finishedAverages = averageResults(finished);

	return {
		done: finished.length,
		total: results.length,
		averageTurnaround:
			finished.length > 0 ? finishedAverages.turnaround : undefined,
		averageWaiting: finished.length > 0 ? finishedAverages.waiting : undefined,
		averageResponse:
			started.length > 0 ? averageResults(started).response : undefined,
		utilization: elapsed > 0 ? busy / elapsed : undefined,
	};
}
