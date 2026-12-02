import { describe, expect, it } from "vitest";
import { cuesBetween } from "#lib/components/algorithm/shared/cues.ts";
import { roundRobin } from "#lib/scheduling/round-robin/scheduler.ts";
import { snapshotAt } from "#lib/scheduling/shared/snapshot.ts";

const schedule = roundRobin(
	[
		{ id: "P1", arrival: 0, burst: 3 },
		{ id: "P2", arrival: 1, burst: 1 },
	],
	2,
);
const step = (from: number) =>
	cuesBetween(snapshotAt(schedule, from), snapshotAt(schedule, from + 1));

describe("cuesBetween", () => {
	it("sounds an arrival when a process shows up", () => {
		expect(step(0)).toEqual(["arrive"]);
	});

	it("sounds a preemption and the next dispatch when the quantum ends", () => {
		expect(step(1)).toEqual(["preempt", "dispatch"]);
	});

	it("sounds a completion before the next dispatch", () => {
		expect(step(2)).toEqual(["complete", "dispatch"]);
	});

	it("stays quiet when nothing changes", () => {
		const at = snapshotAt(schedule, 0);

		expect(cuesBetween(at, at)).toEqual([]);
	});
});
