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

interface JoinEvent {
	time: number;
	reason: "arrival" | "requeue";
}

const JOIN_RANK: Record<JoinEvent["reason"], number> = {
	arrival: 0,
	requeue: 1,
};

function validateQuantum(quantum: number): void {
	if (!Number.isFinite(quantum) || quantum < 0) {
		throw new RangeError(
			"Time quantum must be zero (no limit) or a positive, finite number",
		);
	}
}

interface Simulation {
	schedule: Schedule;
	joinLog: ReadonlyMap<string, readonly JoinEvent[]>;
}

function simulate(processes: readonly Process[], quantum: number): Simulation {
	validateProcesses(processes);
	validateQuantum(quantum);

	const slice = quantum === 0 ? Number.POSITIVE_INFINITY : quantum;

	const arrivalOrder: Entry[] = processes
		.map((process, order) => ({ process, order }))
		.sort((a, b) => a.process.arrival - b.process.arrival || a.order - b.order);

	const remaining = new Map(processes.map(({ id, burst }) => [id, burst]));
	const started = new Map<string, number>();
	const joinLog = new Map<string, JoinEvent[]>(
		processes.map(({ id }) => [id, []]),
	);
	const queue: Entry[] = [];
	const segments: Segment[] = [];
	const resultsById = new Map<string, ProcessResult>();

	let clock = 0;
	let cursor = 0;

	const join = (
		id: string,
		time: number,
		reason: JoinEvent["reason"],
	): void => {
		(joinLog.get(id) as JoinEvent[]).push({ time, reason });
	};

	const admitArrivals = (): void => {
		while (
			cursor < arrivalOrder.length &&
			arrivalOrder[cursor].process.arrival <= clock
		) {
			const entry = arrivalOrder[cursor];
			queue.push(entry);
			join(entry.process.id, entry.process.arrival, "arrival");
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

		const ran = Math.min(slice, left);
		const start = clock;
		clock += ran;
		segments.push({ kind: "run", process: process.id, start, end: clock });
		remaining.set(process.id, left - ran);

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
			join(process.id, clock, "requeue");
		}

		idleUntilNextArrival();
	}

	const results = processes.flatMap(({ id }) => {
		const result = resultsById.get(id);
		return result ? [result] : [];
	});

	return { schedule: { segments, results }, joinLog };
}

export function roundRobin(
	processes: readonly Process[],
	quantum: number,
): Schedule {
	return simulate(processes, quantum).schedule;
}

/*
 * Orders ready ids by when they last joined the queue: their arrival, or the
 * end of their last slice. On a tie, a new arrival goes before the process
 * that was just interrupted. Needs the current time because that order
 * changes every tick, unlike priority's.
 */
export function readyOrder(
	processes: readonly Process[],
	quantum: number,
): (a: { id: string }, b: { id: string }, time: number) => number {
	const { joinLog } = simulate(processes, quantum);

	const lastJoinAt = (id: string, time: number): JoinEvent | undefined => {
		const log = joinLog.get(id);
		if (!log) return undefined;
		for (let index = log.length - 1; index >= 0; index--) {
			if (log[index].time <= time) return log[index];
		}
		return undefined;
	};

	return (a, b, time) => {
		const left = lastJoinAt(a.id, time);
		const right = lastJoinAt(b.id, time);
		if (!left || !right) return 0;
		return (
			left.time - right.time || JOIN_RANK[left.reason] - JOIN_RANK[right.reason]
		);
	};
}
