// First Come, First Served: runs processes to completion in arrival order.
import type {
	Process,
	ProcessResult,
	Schedule,
	Segment,
} from "../shared/types.ts";
import { validateProcesses } from "../shared/validate.ts";

export function fcfs(processes: readonly Process[]): Schedule {
	validateProcesses(processes);

	const queue = processes
		.map((process, order) => ({ process, order }))
		.sort((a, b) => a.process.arrival - b.process.arrival || a.order - b.order);

	const segments: Segment[] = [];
	const resultsById = new Map<string, ProcessResult>();
	let clock = 0;

	for (const { process } of queue) {
		if (clock < process.arrival) {
			segments.push({ kind: "idle", start: clock, end: process.arrival });
			clock = process.arrival;
		}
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
			waiting: start - process.arrival,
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
