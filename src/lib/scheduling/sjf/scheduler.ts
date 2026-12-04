// Shortest Job First: runs the shortest ready process to completion.
import type {
	Process,
	ProcessResult,
	Schedule,
	Segment,
} from "../shared/types.ts";
import { validateProcesses } from "../shared/validate.ts";

interface Entry {
	process: Process;
	order: number;
}

const compareByBurst = (a: Entry, b: Entry): number =>
	a.process.burst - b.process.burst || a.order - b.order;

export function readyOrder(
	processes: readonly Process[],
): (a: { id: string }, b: { id: string }) => number {
	const entries = new Map(
		processes.map((process, order) => [
			process.id,
			{ process, order } satisfies Entry,
		]),
	);
	return (a, b) => {
		const left = entries.get(a.id);
		const right = entries.get(b.id);
		return left && right ? compareByBurst(left, right) : 0;
	};
}

export function sjf(processes: readonly Process[]): Schedule {
	validateProcesses(processes);

	const arrivalOrder: Entry[] = processes
		.map((process, order) => ({ process, order }))
		.sort((a, b) => a.process.arrival - b.process.arrival || a.order - b.order);
	const ready: Entry[] = [];
	const segments: Segment[] = [];
	const resultsById = new Map<string, ProcessResult>();
	let clock = 0;
	let cursor = 0;

	while (resultsById.size < processes.length) {
		while (
			cursor < arrivalOrder.length &&
			arrivalOrder[cursor].process.arrival <= clock
		) {
			ready.push(arrivalOrder[cursor]);
			cursor++;
		}

		if (ready.length === 0) {
			const next = arrivalOrder[cursor];
			if (!next) break;
			if (next.process.arrival > clock) {
				segments.push({
					kind: "idle",
					start: clock,
					end: next.process.arrival,
				});
			}
			clock = next.process.arrival;
			continue;
		}

		ready.sort(compareByBurst);
		const entry = ready.shift();
		if (!entry) continue;

		const { process } = entry;
		const start = clock;
		const completion = start + process.burst;
		segments.push({ kind: "run", process: process.id, start, end: completion });
		resultsById.set(process.id, {
			id: process.id,
			arrival: process.arrival,
			burst: process.burst,
			start,
			completion,
			turnaround: completion - process.arrival,
			waiting: completion - process.arrival - process.burst,
			response: start - process.arrival,
		});
		clock = completion;
	}

	const results = processes.flatMap(({ id }) => {
		const result = resultsById.get(id);
		return result ? [result] : [];
	});

	return { segments, results };
}
