import { afterEach, describe, expect, it } from "vitest";
import { Sound } from "#lib/components/algorithm/shared/sound.svelte.ts";

afterEach(() => localStorage.clear());

describe("Sound", () => {
	it("starts unmuted", () => {
		const sound = new Sound();
		sound.restore();

		expect(sound.isMuted).toBe(false);
	});

	it("remembers being muted across instances", () => {
		new Sound().toggle();

		const next = new Sound();
		next.restore();

		expect(next.isMuted).toBe(true);
	});

	it("plays nothing without an audio context", () => {
		const sound = new Sound();

		expect(() => sound.play(["arrive", "dispatch"])).not.toThrow();
	});
});
