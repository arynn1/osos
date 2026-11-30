import { describe, expect, it } from "vitest";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import { snapshotAt } from "#lib/scheduling/shared/snapshot.ts";

const schedule = fcfs(SAMPLE_WORKLOAD);

describe("snapshotAt", () => {
	it("knows who is running, waiting and not yet arrived", () => {
		const snapshot = snapshotAt(schedule, 2);

		expect(snapshot.running).toBe("P1");
		expect(snapshot.ready).toEqual(["P2", "P3"]);
		expect(snapshot.statuses.get("P4")).toBe("pending");
		expect(snapshot.statuses.get("P1")).toBe("running");
	});

	it("marks finished processes as done", () => {
		const snapshot = snapshotAt(schedule, 9);

		expect(snapshot.statuses.get("P1")).toBe("done");
		expect(snapshot.statuses.get("P3")).toBe("done");
		expect(snapshot.running).toBe("P4");
	});

	it("has no running process while the CPU idles", () => {
		const idle = fcfs([{ id: "A", arrival: 3, burst: 1 }]);

		expect(snapshotAt(idle, 1).running).toBeNull();
		expect(snapshotAt(idle, 1).statuses.get("A")).toBe("pending");
	});

	it("reports everything done at the end", () => {
		const snapshot = snapshotAt(schedule, 14);

		expect(snapshot.running).toBeNull();
		expect(
			[...snapshot.statuses.values()].every((status) => status === "done"),
		).toBe(true);
	});
});
