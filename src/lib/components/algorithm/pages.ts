// Page bodies for algorithms whose simulators exist, keyed by slug.
import type { Component } from "svelte";
import FcfsSimulator from "./fcfs/Simulator.svelte";
import PrioritySimulator from "./priority/Simulator.svelte";
import RoundRobinSimulator from "./round-robin/Simulator.svelte";
import SjfSimulator from "./sjf/Simulator.svelte";
import SrtfSimulator from "./srtf/Simulator.svelte";

export const ALGORITHM_PAGES: Readonly<Record<string, Component>> = {
	fcfs: FcfsSimulator,
	priority: PrioritySimulator,
	"round-robin": RoundRobinSimulator,
	sjf: SjfSimulator,
	srtf: SrtfSimulator,
};
