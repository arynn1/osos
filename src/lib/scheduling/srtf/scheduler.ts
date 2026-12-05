// Shortest Remaining Time First: preempts for the ready process with the least remaining burst.

import { scheduleByKey } from "../shared/schedule-by-key.ts";
import type {
	Process,
	ReadyComparatorFactory,
	Schedule,
} from "../shared/types.ts";

export function readyOrder(
	processes: readonly Process[],
): ReadyComparatorFactory {
	const entries = new Map(
		processes.map((process, order) => [process.id, { process, order }]),
	);
	return (time, schedule) => {
		const remaining = new Map(
			processes.map((process) => {
				const ran = schedule.segments.reduce(
					(sum, segment) =>
						segment.kind === "run" && segment.process === process.id
							? sum +
								Math.min(
									Math.max(time - segment.start, 0),
									segment.end - segment.start,
								)
							: sum,
					0,
				);
				return [process.id, process.burst - ran];
			}),
		);
		return (a, b) => {
			const left = entries.get(a.id);
			const right = entries.get(b.id);
			if (!left || !right) return 0;
			const leftRemaining = remaining.get(a.id);
			const rightRemaining = remaining.get(b.id);
			if (leftRemaining === undefined || rightRemaining === undefined) return 0;

			return (
				leftRemaining - rightRemaining ||
				left.process.arrival - right.process.arrival ||
				left.order - right.order
			);
		};
	};
}

export function srtf(processes: readonly Process[]): Schedule {
	return scheduleByKey(processes, (process, remaining) => {
		const left = remaining.get(process.id);
		if (left === undefined)
			throw new Error(`Missing remaining time for process "${process.id}"`);
		return left;
	});
}
