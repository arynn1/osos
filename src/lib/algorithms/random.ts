// Random values for processes added to the process table.
import type { Process } from "#lib/scheduling/shared/types.ts";

export const RANDOM_ARRIVAL = { min: 0, max: 10 } as const;
export const RANDOM_BURST = { min: 1, max: 10 } as const;
export const RANDOM_PRIORITY = { min: 1, max: 5 } as const;

interface Range {
	min: number;
	max: number;
}

export function randomInt(
	{ min, max }: Range,
	random: () => number = Math.random,
): number {
	return min + Math.floor(random() * (max - min + 1));
}

export function randomProcess(
	id: string,
	withPriority: boolean,
	random: () => number = Math.random,
): Process {
	const process = {
		id,
		arrival: randomInt(RANDOM_ARRIVAL, random),
		burst: randomInt(RANDOM_BURST, random),
	};
	return withPriority
		? { ...process, priority: randomInt(RANDOM_PRIORITY, random) }
		: process;
}
