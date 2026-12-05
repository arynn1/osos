// The state of every process at a given time in a computed schedule.
import type { ProcessResult, Schedule } from "./types.ts";

export type ProcessStatus = "pending" | "ready" | "running" | "done";

export interface Snapshot {
	time: number;
	running: string | null;
	ready: readonly string[];
	statuses: ReadonlyMap<string, ProcessStatus>;
}

export function snapshotAt(
	schedule: Schedule,
	time: number,
	compareReady: (a: ProcessResult, b: ProcessResult, time: number) => number = (
		a,
		b,
	) => a.arrival - b.arrival,
): Snapshot {
	const { segments, results } = schedule;
	const current = segments.find(
		(segment) =>
			segment.kind === "run" && segment.start <= time && time < segment.end,
	);
	const running = current?.kind === "run" ? current.process : null;

	const statuses = new Map<string, ProcessStatus>(
		results.map((result) => {
			if (time < result.arrival) return [result.id, "pending"];
			if (result.completion <= time) return [result.id, "done"];
			if (result.id === running) return [result.id, "running"];
			return [result.id, "ready"];
		}),
	);

	const ready = results
		.filter(({ id }) => statuses.get(id) === "ready")
		.toSorted((a, b) => compareReady(a, b, time))
		.map(({ id }) => id);

	return { time, running, ready, statuses };
}
