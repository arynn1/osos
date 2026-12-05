// Shortest Remaining Time First: preempts for the ready process with the least remaining burst.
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

const compareByArrival = (a: Entry, b: Entry): number =>
	a.process.arrival - b.process.arrival || a.order - b.order;

const compareByRemaining = (
	a: Entry,
	b: Entry,
	remaining: ReadonlyMap<string, number>,
): number =>
	(remaining.get(a.process.id) as number) -
		(remaining.get(b.process.id) as number) || compareByArrival(a, b);

export function readyOrder(
	processes: readonly Process[],
): (
	a: { id: string },
	b: { id: string },
	at?: number,
	schedule?: Schedule,
) => number {
	const entries = new Map(
		processes.map((process, order) => [process.id, { process, order }]),
	);
	return (a, b, at, schedule) => {
		const left = entries.get(a.id);
		const right = entries.get(b.id);
		if (!left || !right) return 0;

		const remaining = (process: Process): number => {
			if (at === undefined || schedule === undefined) return process.burst;
			const ran = schedule.segments.reduce(
				(sum, segment) =>
					segment.kind === "run" && segment.process === process.id
						? sum +
							Math.min(
								Math.max(at - segment.start, 0),
								segment.end - segment.start,
							)
						: sum,
				0,
			);
			return process.burst - ran;
		};

		return (
			remaining(left.process) - remaining(right.process) ||
			compareByArrival(left, right)
		);
	};
}

export function srtf(processes: readonly Process[]): Schedule {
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

	admitArrivals();
	idleUntilNextArrival();

	while (ready.length > 0) {
		ready.sort((a, b) => compareByRemaining(a, b, remaining));
		const entry = ready.shift() as Entry;
		const { process } = entry;
		const left = remaining.get(process.id) as number;

		if (!started.has(process.id)) started.set(process.id, clock);

		const nextArrival =
			cursor < arrivalOrder.length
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
