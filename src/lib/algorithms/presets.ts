// Scenario workloads that each show one scheduling behaviour.
import { SAMPLE_WORKLOAD } from "./registry.ts";
import type { SampleProcess } from "./types.ts";

export interface Preset {
	key: string;
	name: string;
	description: string;
	processes: readonly SampleProcess[];
}

export const PRESETS: readonly Preset[] = [
	{
		key: "textbook",
		name: "Textbook",
		description: "The default five-process workload.",
		processes: SAMPLE_WORKLOAD,
	},
	{
		key: "convoy",
		name: "Convoy effect",
		description: "One long job arrives first and short jobs pile up behind it.",
		processes: [
			{ id: "P1", arrival: 0, burst: 12, priority: 3 },
			{ id: "P2", arrival: 1, burst: 2, priority: 1 },
			{ id: "P3", arrival: 1, burst: 1, priority: 2 },
			{ id: "P4", arrival: 2, burst: 2, priority: 4 },
		],
	},
	{
		key: "idle",
		name: "Idle CPU",
		description: "Gaps between arrivals leave the CPU with nothing to run.",
		processes: [
			{ id: "P1", arrival: 0, burst: 3, priority: 2 },
			{ id: "P2", arrival: 6, burst: 2, priority: 1 },
			{ id: "P3", arrival: 7, burst: 3, priority: 3 },
			{ id: "P4", arrival: 14, burst: 2, priority: 2 },
		],
	},
	{
		key: "simultaneous",
		name: "Simultaneous arrivals",
		description: "Every process arrives at time 0, so ties decide the order.",
		processes: [
			{ id: "P1", arrival: 0, burst: 6, priority: 3 },
			{ id: "P2", arrival: 0, burst: 2, priority: 1 },
			{ id: "P3", arrival: 0, burst: 4, priority: 2 },
			{ id: "P4", arrival: 0, burst: 1, priority: 4 },
		],
	},
	{
		key: "starvation",
		name: "Starvation",
		description:
			"A low-priority job arrives early but keeps losing to newer, higher-priority ones.",
		processes: [
			{ id: "P1", arrival: 0, burst: 4, priority: 2 },
			{ id: "P2", arrival: 1, burst: 3, priority: 20 },
			{ id: "P3", arrival: 2, burst: 4, priority: 1 },
			{ id: "P4", arrival: 4, burst: 3, priority: 2 },
			{ id: "P5", arrival: 6, burst: 4, priority: 1 },
			{ id: "P6", arrival: 9, burst: 2, priority: 3 },
		],
	},
];

export function findPreset(key: string): Preset | undefined {
	return PRESETS.find((preset) => preset.key === key);
}
