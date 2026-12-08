import { describe, expect, it } from "vitest";
import {
	MAX_ARRIVAL,
	MAX_BURST,
	MAX_PRIORITY,
	MAX_PROCESSES,
} from "#lib/algorithms/limits.ts";
import { findPreset, PRESETS } from "#lib/algorithms/presets.ts";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import { priority } from "#lib/scheduling/priority/scheduler.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";
import { validateProcesses } from "#lib/scheduling/shared/validate.ts";
import { srtf } from "#lib/scheduling/srtf/scheduler.ts";

const averageWaiting = ({ results }: Schedule): number =>
	results.reduce((sum, result) => sum + result.waiting, 0) / results.length;

const presetProcesses = (key: string) => {
	const preset = findPreset(key);
	if (!preset) throw new Error(`Missing preset "${key}"`);
	return preset.processes;
};

describe("scenario presets", () => {
	it("uses unique keys", () => {
		const keys = PRESETS.map((preset) => preset.key);

		expect(new Set(keys).size).toBe(keys.length);
	});

	it("starts with the textbook workload", () => {
		expect(PRESETS[0]?.processes).toBe(SAMPLE_WORKLOAD);
	});

	it("finds a preset by key", () => {
		expect(findPreset("convoy")?.name).toBe("Convoy effect");
		expect(findPreset("missing")).toBeUndefined();
	});

	describe.each(PRESETS)("$name", ({ processes }) => {
		it("is a workload every scheduler accepts", () => {
			expect(() => validateProcesses(processes)).not.toThrow();
		});

		it("numbers its processes P1 upward", () => {
			expect(processes.map((process) => process.id)).toEqual(
				processes.map((_, index) => `P${index + 1}`),
			);
		});

		it("fits within the process table's limits", () => {
			expect(processes.length).toBeLessThanOrEqual(MAX_PROCESSES);
			for (const process of processes) {
				expect(process.arrival).toBeLessThanOrEqual(MAX_ARRIVAL);
				expect(process.burst).toBeGreaterThanOrEqual(1);
				expect(process.burst).toBeLessThanOrEqual(MAX_BURST);
				expect(process.priority).toBeGreaterThanOrEqual(1);
				expect(process.priority).toBeLessThanOrEqual(MAX_PRIORITY);
			}
		});
	});

	it("convoy makes FCFS wait at least twice as long as SRTF", () => {
		const processes = presetProcesses("convoy");

		expect(averageWaiting(fcfs(processes))).toBeGreaterThanOrEqual(
			2 * averageWaiting(srtf(processes)),
		);
	});

	it("idle CPU leaves idle gaps in the FCFS timeline", () => {
		const { segments } = fcfs(presetProcesses("idle"));

		expect(segments.filter((segment) => segment.kind === "idle")).toEqual([
			{ kind: "idle", start: 3, end: 6 },
			{ kind: "idle", start: 11, end: 14 },
		]);
	});

	it("simultaneous arrivals all arrive at time 0", () => {
		expect(
			presetProcesses("simultaneous").every((process) => process.arrival === 0),
		).toBe(true);
	});

	it("starvation finishes the early low-priority job last", () => {
		const { results } = priority(presetProcesses("starvation"), false);
		const last = results.reduce((latest, result) =>
			result.completion > latest.completion ? result : latest,
		);

		expect(last).toMatchObject({ id: "P2", arrival: 1, waiting: 16 });
	});
});
