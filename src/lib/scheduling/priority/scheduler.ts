// Priority scheduling: runs the highest-priority (lowest number) ready process next.
import type {
	Process,
	ProcessResult,
	Schedule,
	Segment,
} from "../shared/types.ts";
import { validateProcesses } from "../shared/validate.ts";

interface Entry {
	process: Process;
	priority: number;
	order: number;
}

const compareByArrival = (a: Entry, b: Entry): number =>
	a.process.arrival - b.process.arrival || a.order - b.order;

const compareByPriority = (a: Entry, b: Entry): number =>
	a.priority - b.priority || compareByArrival(a, b);

const toEntry = (process: Process, order: number): Entry => ({
	process,
	priority: process.priority ?? Number.POSITIVE_INFINITY,
	order,
});

/* Orders process ids the way the scheduler picks among ready processes. */
export function readyOrder(
	processes: readonly Process[],
): (a: { id: string }, b: { id: string }) => number {
	const entries = new Map(
		processes.map((process, order) => [process.id, toEntry(process, order)]),
	);
	return (a, b) => {
		const left = entries.get(a.id);
		const right = entries.get(b.id);
		return left && right ? compareByPriority(left, right) : 0;
	};
}

export function priority(
	processes: readonly Process[],
	preemptive: boolean,
): Schedule {
	validateProcesses(processes);

	const entries: Entry[] = processes.map((process, order) => {
		if (process.priority === undefined) {
			throw new RangeError(`Process "${process.id}" needs a priority`);
		}
		return toEntry(process, order);
	});

	const arrivalOrder = entries.toSorted(compareByArrival);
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

	admitArrivals();
	idleUntilNextArrival();

	while (ready.length > 0) {
		ready.sort(compareByPriority);
		const entry = ready.shift() as Entry;
		const { process } = entry;
		const left = remaining.get(process.id) as number;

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
			const firstStart = started.get(process.id) as number;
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
