// Shortest Job First: runs the shortest ready process to completion.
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
	return () => (a, b) => {
		const left = entries.get(a.id);
		const right = entries.get(b.id);
		if (!left || !right) return 0;

		return (
			left.process.burst - right.process.burst ||
			left.process.arrival - right.process.arrival ||
			left.order - right.order
		);
	};
}

export function sjf(processes: readonly Process[]): Schedule {
	return scheduleByKey(processes, (process) => process.burst, false);
}
