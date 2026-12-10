// Scenario workloads that each show one scheduling behaviour at any process count.
import { MAX_PROCESSES } from "./limits.ts";
import { SAMPLE_WORKLOAD } from "./registry.ts";
import type { SampleProcess } from "./types.ts";

export interface Preset {
	key: string;
	name: string;
	description: string;
	minProcesses: number;
	build: (count: number) => SampleProcess[];
}

const CONVOY_BURST = 12;
const IDLE_PERIOD = 7;
const STARVED_PRIORITY = 20;
const SIMULTANEOUS_BURSTS = [6, 2, 4, 1, 5, 3, 7, 2, 8, 3];
const SIMULTANEOUS_PRIORITIES = [3, 1, 2, 4, 5, 2, 1, 3, 4, 5];

const cycle = <T>(values: readonly T[], index: number): T =>
	values[index % values.length] as T;

const generate = (
	count: number,
	make: (index: number) => Omit<SampleProcess, "id">,
): SampleProcess[] =>
	Array.from({ length: count }, (_, index) => ({
		id: `P${index + 1}`,
		...make(index),
	}));

export const PRESETS: readonly Preset[] = [
	{
		key: "textbook",
		name: "Textbook",
		description:
			"The default workload: staggered arrivals, short varied bursts.",
		minProcesses: 1,
		build: (count) =>
			generate(count, (index) => {
				const { burst, priority } = cycle(SAMPLE_WORKLOAD, index);
				return { arrival: index, burst, priority };
			}),
	},
	{
		key: "convoy",
		name: "Convoy effect",
		description: "One long job arrives first and short jobs pile up behind it.",
		minProcesses: 2,
		build: (count) =>
			generate(count, (index) =>
				index === 0
					? { arrival: 0, burst: CONVOY_BURST, priority: 3 }
					: {
							arrival: Math.ceil(index / 2),
							burst: index % 2 === 1 ? 2 : 1,
							priority: ((index - 1) % 4) + 1,
						},
			),
	},
	{
		key: "idle",
		name: "Idle CPU",
		description: "Processes arrive in pairs with gaps that leave the CPU idle.",
		minProcesses: 3,
		build: (count) =>
			generate(count, (index) => {
				const isFirst = index % 2 === 0;
				return {
					arrival: Math.floor(index / 2) * IDLE_PERIOD + (isFirst ? 0 : 1),
					burst: isFirst ? 3 : 2,
					priority: isFirst ? 2 : 1,
				};
			}),
	},
	{
		key: "simultaneous",
		name: "Simultaneous arrivals",
		description: "Every process arrives at time 0, so ties decide the order.",
		minProcesses: 2,
		build: (count) =>
			generate(count, (index) => ({
				arrival: 0,
				burst: cycle(SIMULTANEOUS_BURSTS, index),
				priority: cycle(SIMULTANEOUS_PRIORITIES, index),
			})),
	},
	{
		key: "starvation",
		name: "Starvation",
		description:
			"A low-priority job arrives early but keeps losing to newer, higher-priority ones.",
		minProcesses: 3,
		build: (count) =>
			generate(count, (index) => {
				if (index === 0) return { arrival: 0, burst: 4, priority: 2 };
				if (index === 1)
					return { arrival: 1, burst: 3, priority: STARVED_PRIORITY };
				return {
					arrival: 2 * (index - 1),
					burst: 3,
					priority: (index % 3) + 1,
				};
			}),
	},
];

export function findPreset(key: string): Preset | undefined {
	return PRESETS.find((preset) => preset.key === key);
}

export function presetProcesses(
	preset: Preset,
	count: number,
): SampleProcess[] {
	return preset.build(
		Math.min(Math.max(count, preset.minProcesses), MAX_PROCESSES),
	);
}
