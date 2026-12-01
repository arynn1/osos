// Round Robin: cycles the ready queue, giving each process a fixed time quantum.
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

export function roundRobin(
	processes: readonly Process[],
	quantum: number,
): Schedule {
	validateProcesses(processes);
	if (!Number.isFinite(quantum) || quantum <= 0) {
		throw new RangeError("Time quantum must be a finite, positive number");
	}

	const arrivalOrder: Entry[] = processes
		.map((process, order) => ({ process, order }))
		.sort((a, b) => a.process.arrival - b.process.arrival || a.order - b.order);

	const remaining = new Map(processes.map(({ id, burst }) => [id, burst]));
	const started = new Map<string, number>();
	const queue: Entry[] = [];
	const segments: Segment[] = [];
	const resultsById = new Map<string, ProcessResult>();

	let clock = 0;
	let cursor = 0;

	const admitArrivals = (): void => {
		while (
			cursor < arrivalOrder.length &&
			arrivalOrder[cursor].process.arrival <= clock
		) {
			queue.push(arrivalOrder[cursor]);
			cursor++;
		}
	};

	const idleUntilNextArrival = (): void => {
		if (queue.length > 0 || cursor >= arrivalOrder.length) return;
		const next = arrivalOrder[cursor].process.arrival;
		if (next > clock) segments.push({ kind: "idle", start: clock, end: next });
		clock = next;
		admitArrivals();
	};

	admitArrivals();
	idleUntilNextArrival();

	while (queue.length > 0) {
		const entry = queue.shift() as Entry;
		const { process } = entry;
		const left = remaining.get(process.id) as number;

		if (!started.has(process.id)) started.set(process.id, clock);

		const slice = Math.min(quantum, left);
		const start = clock;
		clock += slice;
		segments.push({ kind: "run", process: process.id, start, end: clock });
		remaining.set(process.id, left - slice);

		// Processes that arrived *during* this slice join the queue before
		// the preempted process is requeued — the standard RR convention.
		admitArrivals();

		if (remaining.get(process.id) === 0) {
			const completion = clock;
			resultsById.set(process.id, {
				id: process.id,
				arrival: process.arrival,
				burst: process.burst,
				start: started.get(process.id) as number,
				completion,
				turnaround: completion - process.arrival,
				waiting: completion - process.arrival - process.burst,
				response: (started.get(process.id) as number) - process.arrival,
			});
		} else {
			queue.push(entry);
		}

		idleUntilNextArrival();
	}

	const results = processes.flatMap(({ id }) => {
		const result = resultsById.get(id);
		return result ? [result] : [];
	});

	return { segments, results };
}
