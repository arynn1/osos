// Human-readable labels for algorithm scheduling modes.
import type { Family } from "./types.ts";

const MODE_LABELS: Record<Family, string> = {
	preemptive: "Preemptive",
	"non-preemptive": "Non-preemptive",
};

export function modesLabel(modes: readonly Family[]): string {
	return modes.map((mode) => MODE_LABELS[mode]).join(" & ");
}

export function isPreemptive(modes: readonly Family[]): boolean {
	return modes.includes("preemptive");
}
