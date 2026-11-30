import { describe, expect, it } from "vitest";
import { isPreemptive, modesLabel } from "#lib/algorithms/labels.ts";

describe("algorithm labels", () => {
	it("names a single mode", () => {
		expect(modesLabel(["preemptive"])).toBe("Preemptive");
		expect(modesLabel(["non-preemptive"])).toBe("Non-preemptive");
	});

	it("joins both modes", () => {
		expect(modesLabel(["preemptive", "non-preemptive"])).toBe(
			"Preemptive & Non-preemptive",
		);
	});

	it("detects a preemptive mode", () => {
		expect(isPreemptive(["non-preemptive"])).toBe(false);
		expect(isPreemptive(["preemptive", "non-preemptive"])).toBe(true);
	});
});
