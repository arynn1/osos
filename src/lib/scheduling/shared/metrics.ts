// Aggregate measures for a computed schedule.
import type { Schedule, ScheduleSummary } from "./types.ts";

const average = (values: readonly number[]): number =>
	values.length === 0
		? 0
		: values.reduce((sum, value) => sum + value, 0) / values.length;

export function summarize({ segments, results }: Schedule): ScheduleSummary {
	const makespan = segments.at(-1)?.end ?? 0;
	const busy = segments.reduce(
		(sum, segment) =>
			segment.kind === "run" ? sum + segment.end - segment.start : sum,
		0,
	);

	return {
		averageWaiting: average(results.map(({ waiting }) => waiting)),
		averageTurnaround: average(results.map(({ turnaround }) => turnaround)),
		averageResponse: average(results.map(({ response }) => response)),
		makespan,
		utilization: makespan === 0 ? 0 : busy / makespan,
		throughput: makespan === 0 ? 0 : results.length / makespan,
	};
}
