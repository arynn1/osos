// Priority scheduling: runs the highest-priority (lowest number) ready process next.

import { scheduleByKey } from "../shared/schedule-by-key.ts";
import type {
	Process,
	ReadyComparatorFactory,
	Schedule,
} from "../shared/types.ts";
import { validateProcesses } from "../shared/validate.ts";

export function readyOrder(
	processes: readonly Process[],
): ReadyComparatorFactory {
	const entries = new Map(
		processes.map((process, order) => [process.id, { process, order }]),
	);
	return () => (a, b) => {
		const left = entries.get(a.id);
		const right = entries.get(b.id);
		if (!left || !right) return 0;

		return (
			(left.process.priority ?? Number.POSITIVE_INFINITY) -
				(right.process.priority ?? Number.POSITIVE_INFINITY) ||
			left.process.arrival - right.process.arrival ||
			left.order - right.order
		);
	};
}

export function priority(
	processes: readonly Process[],
	preemptive: boolean,
): Schedule {
	validateProcesses(processes);

	processes.forEach((process) => {
		if (process.priority === undefined) {
			throw new RangeError(`Process "${process.id}" needs a priority`);
		}
	});
	return scheduleByKey(
		processes,
		(process) => {
			if (process.priority === undefined) {
				throw new RangeError(`Process "${process.id}" needs a priority`);
			}
			return process.priority;
		},
		preemptive,
	);
}
