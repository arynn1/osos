// Sound cues for what changed between two consecutive snapshots.
import type { Snapshot } from "#lib/scheduling/shared/snapshot.ts";

export type Cue = "complete" | "preempt" | "arrive" | "dispatch";

export function cuesBetween(previous: Snapshot, next: Snapshot): Cue[] {
	const cues: Cue[] = [];
	const changed = (status: string) =>
		[...next.statuses].some(
			([id, now]) => now === status && previous.statuses.get(id) !== now,
		);

	if (changed("done")) cues.push("complete");
	if (
		previous.running !== null &&
		previous.running !== next.running &&
		next.statuses.get(previous.running) === "ready"
	)
		cues.push("preempt");
	if (
		[...next.statuses].some(
			([id, now]) =>
				now !== "pending" && previous.statuses.get(id) === "pending",
		)
	)
		cues.push("arrive");
	if (next.running !== null && next.running !== previous.running)
		cues.push("dispatch");

	return cues;
}
