import type { Process, ProcessResult, Schedule, Segment } from "./types.ts";
import { validateProcesses } from "./validate.ts";

interface Entry {
	process: Process;
	order: number;
}

const compareByArrival = (a: Entry, b: Entry): number =>
	a.process.arrival - b.process.arrival || a.order - b.order;

export function scheduleByKey(
	processes: readonly Process[],
	key: (process: Process, remaining: ReadonlyMap<string, number>) => number,
	preemptive = true,
): Schedule {
	validateProcesses(processes);

	const arrivalOrder: Entry[] = processes
		.map((process, order) => ({ process, order }))
		.sort(compareByArrival);
	const remaining = new Map(processes.map(({ id, burst }) => [id, burst]));
	const started = new Map<string, number>();
	const ready: Entry[] = [];
	const segments: Segment[] = [];
	const resultsById = new Map<string, ProcessResult>();

	let clock = 0;
	let cursor = 0;

	const admitArrivals = (): void => {
		while (
			cursor < arrivalOrder.length &&
			arrivalOrder[cursor].process.arrival <= clock
		) {
			ready.push(arrivalOrder[cursor]);
			cursor++;
		}
	};

	const idleUntilNextArrival = (): void => {
		if (ready.length > 0 || cursor >= arrivalOrder.length) return;
		const next = arrivalOrder[cursor].process.arrival;
		if (next > clock) segments.push({ kind: "idle", start: clock, end: next });
		clock = next;
		admitArrivals();
	};

	const recordRun = (processId: string, start: number, end: number): void => {
		const last = segments.at(-1);
		if (
			last?.kind === "run" &&
			last.process === processId &&
			last.end === start
		) {
			segments[segments.length - 1] = { ...last, end };
			return;
		}
		segments.push({ kind: "run", process: processId, start, end });
	};

	const remainingFor = (processId: string): number => {
		const value = remaining.get(processId);
		if (value === undefined)
			throw new Error(`Missing remaining time for process "${processId}"`);
		return value;
	};

	admitArrivals();
	idleUntilNextArrival();

	while (ready.length > 0) {
		ready.sort(
			(a, b) =>
				key(a.process, remaining) - key(b.process, remaining) ||
				compareByArrival(a, b),
		);
		const entry = ready.shift();
		if (!entry) throw new Error("Ready queue unexpectedly became empty");
		const { process } = entry;
		const left = remainingFor(process.id);

		if (!started.has(process.id)) started.set(process.id, clock);

		const nextArrival =
			preemptive && cursor < arrivalOrder.length
				? arrivalOrder[cursor].process.arrival
				: undefined;
		const slice =
			nextArrival !== undefined ? Math.min(left, nextArrival - clock) : left;
		const start = clock;
		clock += slice;
		recordRun(process.id, start, clock);

		const nextLeft = left - slice;
		remaining.set(process.id, nextLeft);
		admitArrivals();

		if (nextLeft === 0) {
			const firstStart = started.get(process.id);
			if (firstStart === undefined)
				throw new Error(`Missing start time for process "${process.id}"`);
			const completion = clock;
			resultsById.set(process.id, {
				id: process.id,
				arrival: process.arrival,
				burst: process.burst,
				start: firstStart,
				completion,
				turnaround: completion - process.arrival,
				waiting: completion - process.arrival - process.burst,
				response: firstStart - process.arrival,
			});
		} else {
			ready.push(entry);
		}

		idleUntilNextArrival();
	}

	const results = processes.flatMap(({ id }) => {
		const result = resultsById.get(id);
		return result ? [result] : [];
	});

	return { segments, results };
}
