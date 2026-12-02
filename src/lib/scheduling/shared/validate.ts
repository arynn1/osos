// Rejects workloads the schedulers cannot simulate.
import type { Process } from "./types.ts";

export function validateProcesses(processes: readonly Process[]): void {
	const seen = new Set<string>();
	for (const { id, arrival, burst, priority } of processes) {
		if (seen.has(id)) throw new RangeError(`Duplicate process id "${id}"`);
		seen.add(id);
		if (!Number.isFinite(arrival) || arrival < 0) {
			throw new RangeError(
				`Process "${id}" needs a finite, non-negative arrival time`,
			);
		}
		if (!Number.isFinite(burst) || burst <= 0) {
			throw new RangeError(
				`Process "${id}" needs a finite, positive burst time`,
			);
		}
		if (
			priority !== undefined &&
			(!Number.isFinite(priority) || priority < 1)
		) {
			throw new RangeError(
				`Process "${id}" needs a finite priority of at least 1`,
			);
		}
	}
}
