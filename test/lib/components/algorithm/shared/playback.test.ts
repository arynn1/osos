import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	Playback,
	TICK_MS,
} from "#lib/components/algorithm/shared/playback.svelte.ts";

let playback: Playback;

beforeEach(() => {
	vi.useFakeTimers({
		toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
	});
	playback = new Playback();
	playback.load(5);
});

afterEach(() => {
	playback.destroy();
	vi.useRealTimers();
});

describe("Playback", () => {
	it("starts paused at the beginning", () => {
		expect(playback.time).toBe(0);
		expect(playback.isPlaying).toBe(false);
	});

	it("advances continuously between ticks while playing", () => {
		playback.play();

		vi.advanceTimersByTime(TICK_MS * 1.5);
		expect(playback.time).toBeGreaterThan(1.4);
		expect(playback.time).toBeLessThan(1.5);
		expect(playback.tick).toBe(1);
	});

	it("replays from the start and stops exactly at the end", () => {
		playback.seek(5);
		playback.play();
		expect(playback.time).toBe(0);

		vi.advanceTimersByTime(TICK_MS * 10);
		expect(playback.time).toBe(5);
		expect(playback.isPlaying).toBe(false);
	});

	it("resumes from where it was paused", () => {
		playback.seek(2);
		playback.play();
		vi.advanceTimersByTime(TICK_MS);
		playback.pause();
		const paused = playback.time;

		vi.advanceTimersByTime(TICK_MS);
		expect(playback.time).toBe(paused);
		expect(paused).toBeCloseTo(3, 1);
	});

	it("steps to whole ticks and seeks within bounds", () => {
		playback.seek(2);
		playback.step(-5);
		expect(playback.time).toBe(0);

		playback.step(1);
		expect(playback.time).toBe(1);

		playback.seek(99);
		expect(playback.time).toBe(5);
	});

	it("steps from a mid-tick pause to the neighbouring whole ticks", () => {
		playback.time = 2.6;
		playback.step(1);
		expect(playback.time).toBe(3);

		playback.time = 2.6;
		playback.step(-1);
		expect(playback.time).toBe(2);
	});

	it("pauses when stepping during playback", () => {
		playback.play();
		playback.step(1);

		expect(playback.isPlaying).toBe(false);
	});

	it("keeps the current time within the new end when the schedule changes", () => {
		playback.seek(4);
		playback.load(8);
		expect(playback.time).toBe(4);

		playback.load(2);
		expect(playback.time).toBe(2);
	});
});
