// Algorithm catalogue with hand-traced timelines for the shared sample workload.
import { timeline } from "./timeline.ts";
import type { Algorithm, Family, SampleProcess } from "./types.ts";

export const SAMPLE_WORKLOAD: readonly SampleProcess[] = [
	{ id: "P1", arrival: 0, burst: 5, priority: 3 },
	{ id: "P2", arrival: 1, burst: 3, priority: 1 },
	{ id: "P3", arrival: 2, burst: 1, priority: 4 },
	{ id: "P4", arrival: 3, burst: 2, priority: 2 },
	{ id: "P5", arrival: 4, burst: 3, priority: 5 },
];

export const ROUND_ROBIN_QUANTUM = 2;

export const ALGORITHMS = [
	{
		slug: "fcfs" as const,
		name: "First Come, First Served",
		shortName: "FCFS",
		modes: ["non-preemptive"] as readonly Family[],
		tagline: "First in line. First served.",
		summary: "Runs processes in the order they arrive, each one to completion.",
		preview: timeline([
			["P1", 5],
			["P2", 3],
			["P3", 1],
			["P4", 2],
			["P5", 3],
		]),
	},
	{
		slug: "sjf" as const,
		name: "Shortest Job First",
		shortName: "SJF",
		modes: ["non-preemptive"] as readonly Family[],
		tagline: "Small jobs. Big wins.",
		summary:
			"Picks the ready process with the shortest burst and lets it finish.",
		preview: timeline([
			["P1", 5],
			["P3", 1],
			["P4", 2],
			["P2", 3],
			["P5", 3],
		]),
	},
	{
		slug: "srtf" as const,
		name: "Shortest Remaining Time First",
		shortName: "SRTF",
		modes: ["preemptive"] as readonly Family[],
		tagline: "Always the shortest. Even mid-run.",
		summary:
			"Preempts the running process whenever a shorter job becomes ready.",
		preview: timeline([
			["P1", 1],
			["P2", 1],
			["P3", 1],
			["P2", 2],
			["P4", 2],
			["P5", 3],
			["P1", 4],
		]),
	},
	{
		slug: "priority" as const,
		name: "Priority Scheduling",
		shortName: "Priority",
		modes: ["preemptive", "non-preemptive"] as readonly Family[],
		tagline: "Importance, respected.",
		summary:
			"Runs the highest-priority ready process next, without interrupting it.",
		preview: timeline([
			["P1", 5],
			["P2", 3],
			["P4", 2],
			["P3", 1],
			["P5", 3],
		]),
	},
	{
		slug: "round-robin" as const,
		name: "Round Robin",
		shortName: "RR",
		modes: ["preemptive"] as readonly Family[],
		tagline: "Everyone gets a turn.",
		summary:
			"Cycles through ready processes, giving each a fixed time quantum.",
		preview: timeline([
			["P1", 2],
			["P2", 2],
			["P3", 1],
			["P1", 2],
			["P4", 2],
			["P5", 2],
			["P2", 1],
			["P1", 1],
			["P5", 1],
		]),
	},
] satisfies readonly Algorithm[];

export type AlgorithmSlug = (typeof ALGORITHMS)[number]["slug"];

export function findAlgorithm(
	slug: string,
): (typeof ALGORITHMS)[number] | undefined {
	return ALGORITHMS.find((algorithm) => algorithm.slug === slug);
}
