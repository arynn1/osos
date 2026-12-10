// Builds contiguous timelines and derives per-schedule metrics.
import type { SampleProcess, ScheduleMetrics, Segment } from "./types.ts";

export function timeline(
	runs: readonly (readonly [process: string, duration: number])[],
): Segment[] {
	let cursor = 0;
	return runs.map(([process, duration]) => {
		const start = cursor;
		cursor += duration;
		return { process, start, end: cursor };
	});
}

export function processNumber(id: string): number {
	const match = /\d+/.exec(id);
	return match ? Number(match[0]) : 0;
}

export const PROCESS_COLORS = 10;

export const processColorIndex = (id: string): number =>
	((processNumber(id) - 1 + PROCESS_COLORS) % PROCESS_COLORS) + 1;

export const processColor = (id: string): string =>
	`var(--color-process-${processColorIndex(id)})`;

export function computeMetrics(
	segments: readonly Segment[],
	processes: readonly SampleProcess[],
): ScheduleMetrics {
	const completion = new Map<string, number>();
	for (const segment of segments) {
		completion.set(
			segment.process,
			Math.max(completion.get(segment.process) ?? 0, segment.end),
		);
	}

	const totals = processes.reduce(
		(sum, process) => {
			const finished = completion.get(process.id);
			if (finished === undefined) {
				throw new Error(`Process ${process.id} never runs in this timeline`);
			}
			const turnaround = finished - process.arrival;
			return {
				turnaround: sum.turnaround + turnaround,
				waiting: sum.waiting + turnaround - process.burst,
			};
		},
		{ turnaround: 0, waiting: 0 },
	);

	const contextSwitches = segments.filter(
		(segment, index) =>
			index > 0 && segments[index - 1]?.process !== segment.process,
	).length;

	return {
		averageWaiting: totals.waiting / processes.length,
		averageTurnaround: totals.turnaround / processes.length,
		contextSwitches,
		makespan: segments.at(-1)?.end ?? 0,
	};
}
