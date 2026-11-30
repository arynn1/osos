// Page bodies for algorithms whose simulators exist, keyed by slug.
import type { Component } from "svelte";
import Simulator from "./fcfs/Simulator.svelte";

export const ALGORITHM_PAGES: Readonly<Record<string, Component>> = {
	fcfs: Simulator,
};
