import { describe, expect, it } from "vitest";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import { priority } from "#lib/scheduling/priority/scheduler.ts";
import { narrate } from "#lib/scheduling/shared/narrate.ts";

const schedule = fcfs(SAMPLE_WORKLOAD);

describe("narrate", () => {
	it("explains the first tick", () => {
		expect(narrate(schedule, 0)).toBe("P1 arrives. P1 starts right away.");
	});

	it("explains a running process and the queue", () => {
		expect(narrate(schedule, 3)).toBe(
			"P4 arrives. P1 keeps running (3 of 5 ticks done). Waiting: P2, P3, P4.",
		);
	});

	it("explains a hand-off", () => {
		expect(narrate(schedule, 5)).toBe(
			"P1 finishes. P2 starts after waiting 4 ticks. Waiting: P3, P4, P5.",
		);
	});

	it("explains the end", () => {
		expect(narrate(schedule, 14)).toBe("P5 finishes. All processes are done.");
	});

	it("explains idle time", () => {
		const idle = fcfs([
			{ id: "A", arrival: 0, burst: 1 },
			{ id: "B", arrival: 4, burst: 1 },
		]);

		expect(narrate(idle, 1)).toBe("A finishes. The CPU idles until t = 4.");
		expect(narrate(idle, 2)).toBe("The CPU is idle.");
	});

	it("joins several arrivals", () => {
		const together = fcfs([
			{ id: "A", arrival: 0, burst: 1 },
			{ id: "B", arrival: 0, burst: 1 },
			{ id: "C", arrival: 0, burst: 1 },
		]);

		expect(narrate(together, 0)).toBe(
			"A, B and C arrive. A starts right away. Waiting: B, C.",
		);
	});

	it("asks for input when there is nothing to schedule", () => {
		expect(narrate(fcfs([]), 0)).toBe("Add a process to see a schedule.");
	});

	it("tracks resumed execution across preemptions", () => {
		const preemptive = priority(SAMPLE_WORKLOAD, true);

		expect(narrate(preemptive, 6)).toBe(
			"P4 finishes. P1 resumes. Waiting: P3, P5.",
		);
		expect(narrate(preemptive, 7)).toBe(
			"P1 keeps running (2 of 5 ticks done). Waiting: P3, P5.",
		);
	});
});
