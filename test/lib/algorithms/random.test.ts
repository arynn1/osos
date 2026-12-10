import { describe, expect, it } from "vitest";
import {
	MAX_ARRIVAL,
	MAX_BURST,
	MAX_PRIORITY,
} from "#lib/algorithms/limits.ts";
import {
	RANDOM_ARRIVAL,
	RANDOM_BURST,
	RANDOM_PRIORITY,
	randomInt,
	randomProcess,
} from "#lib/algorithms/random.ts";

const ALMOST_ONE = 0.999_999;

describe("randomInt", () => {
	it("covers both ends of the range", () => {
		expect(randomInt({ min: 1, max: 10 }, () => 0)).toBe(1);
		expect(randomInt({ min: 1, max: 10 }, () => ALMOST_ONE)).toBe(10);
	});
});

describe("randomProcess", () => {
	it("uses the lowest values when the source returns 0", () => {
		expect(randomProcess("P6", true, () => 0)).toEqual({
			id: "P6",
			arrival: RANDOM_ARRIVAL.min,
			burst: RANDOM_BURST.min,
			priority: RANDOM_PRIORITY.min,
		});
	});

	it("uses the highest values when the source nears 1", () => {
		expect(randomProcess("P6", true, () => ALMOST_ONE)).toEqual({
			id: "P6",
			arrival: RANDOM_ARRIVAL.max,
			burst: RANDOM_BURST.max,
			priority: RANDOM_PRIORITY.max,
		});
	});

	it("leaves out the priority when it isn't shown", () => {
		expect(randomProcess("P6", false, () => 0.5)).not.toHaveProperty(
			"priority",
		);
	});

	it("stays within the process table's limits", () => {
		expect(RANDOM_ARRIVAL.max).toBeLessThanOrEqual(MAX_ARRIVAL);
		expect(RANDOM_BURST.max).toBeLessThanOrEqual(MAX_BURST);
		expect(RANDOM_PRIORITY.max).toBeLessThanOrEqual(MAX_PRIORITY);
	});
});
