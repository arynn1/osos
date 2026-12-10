import { describe, expect, it } from "vitest";
import {
	MAX_ARRIVAL,
	MAX_BURST,
	MAX_PRIORITY,
	MAX_PROCESSES,
} from "#lib/algorithms/limits.ts";
import {
	findPreset,
	PRESETS,
	type Preset,
	presetProcesses,
} from "#lib/algorithms/presets.ts";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import { priority } from "#lib/scheduling/priority/scheduler.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";
import { validateProcesses } from "#lib/scheduling/shared/validate.ts";
import { srtf } from "#lib/scheduling/srtf/scheduler.ts";

const COUNTS = Array.from({ length: MAX_PROCESSES }, (_, index) => index + 1);

const averageWaiting = ({ results }: Schedule): number =>
	results.reduce((sum, result) => sum + result.waiting, 0) / results.length;

const preset = (key: string): Preset => {
	const found = findPreset(key);
	if (!found) throw new Error(`Missing preset "${key}"`);
	return found;
};

const countsFrom = (key: string): number[] =>
	COUNTS.filter((count) => count >= preset(key).minProcesses);

describe("scenario presets", () => {
	it("uses unique keys", () => {
		const keys = PRESETS.map(({ key }) => key);

		expect(new Set(keys).size).toBe(keys.length);
	});

	it("builds the sample workload as the five-process textbook preset", () => {
		expect(presetProcesses(preset("textbook"), 5)).toEqual(SAMPLE_WORKLOAD);
	});

	it("finds a preset by key", () => {
		expect(findPreset("convoy")?.name).toBe("Convoy effect");
		expect(findPreset("missing")).toBeUndefined();
	});

	it("raises a count below the preset's minimum", () => {
		expect(presetProcesses(preset("starvation"), 1)).toHaveLength(3);
	});

	it("caps a count above the process limit", () => {
		expect(presetProcesses(preset("textbook"), 99)).toHaveLength(MAX_PROCESSES);
	});

	describe.each(PRESETS)("$name", (current) => {
		it.each(countsFrom(current.key))("builds %i processes", (count) => {
			const processes = presetProcesses(current, count);

			expect(processes.map(({ id }) => id)).toEqual(
				Array.from({ length: count }, (_, index) => `P${index + 1}`),
			);
			expect(() => validateProcesses(processes)).not.toThrow();
			for (const process of processes) {
				expect(process.arrival).toBeLessThanOrEqual(MAX_ARRIVAL);
				expect(process.burst).toBeGreaterThanOrEqual(1);
				expect(process.burst).toBeLessThanOrEqual(MAX_BURST);
				expect(process.priority).toBeGreaterThanOrEqual(1);
				expect(process.priority).toBeLessThanOrEqual(MAX_PRIORITY);
			}
		});
	});

	it.each(countsFrom("convoy"))(
		"convoy makes FCFS wait at least twice as long as SRTF with %i processes",
		(count) => {
			const processes = presetProcesses(preset("convoy"), count);

			expect(averageWaiting(fcfs(processes))).toBeGreaterThanOrEqual(
				2 * averageWaiting(srtf(processes)),
			);
		},
	);

	it.each(countsFrom("idle"))(
		"idle CPU leaves the CPU idle with %i processes",
		(count) => {
			const { segments } = fcfs(presetProcesses(preset("idle"), count));

			expect(segments.some(({ kind }) => kind === "idle")).toBe(true);
		},
	);

	it("idle CPU idles between each pair of arrivals", () => {
		const { segments } = fcfs(presetProcesses(preset("idle"), 5));

		expect(segments.filter(({ kind }) => kind === "idle")).toEqual([
			{ kind: "idle", start: 5, end: 7 },
			{ kind: "idle", start: 12, end: 14 },
		]);
	});

	it.each(countsFrom("simultaneous"))(
		"simultaneous arrivals all arrive at time 0 with %i processes",
		(count) => {
			expect(
				presetProcesses(preset("simultaneous"), count).every(
					({ arrival }) => arrival === 0,
				),
			).toBe(true);
		},
	);

	it.each(countsFrom("starvation"))(
		"starvation finishes the early low-priority job last with %i processes",
		(count) => {
			const { results } = priority(
				presetProcesses(preset("starvation"), count),
				false,
			);
			const last = results.reduce((latest, result) =>
				result.completion > latest.completion ? result : latest,
			);

			expect(last.id).toBe("P2");
		},
	);

	it("starvation keeps P2 waiting 12 ticks with five processes", () => {
		const { results } = priority(
			presetProcesses(preset("starvation"), 5),
			false,
		);

		expect(results.find(({ id }) => id === "P2")).toMatchObject({
			arrival: 1,
			completion: 16,
			waiting: 12,
		});
	});
});
