import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it } from "vitest";
import PlaybackControls from "#lib/components/algorithm/shared/PlaybackControls.svelte";
import { Playback } from "#lib/components/algorithm/shared/playback.svelte.ts";
import { sound } from "#lib/components/algorithm/shared/sound.svelte.ts";

afterEach(() => {
	if (sound.isMuted) sound.toggle();
	localStorage.clear();
});

describe("PlaybackControls", () => {
	it("mutes and unmutes the sound", async () => {
		const playback = new Playback();
		playback.load(5);
		render(PlaybackControls, { props: { playback } });

		await fireEvent.click(screen.getByRole("button", { name: "Mute sound" }));

		expect(sound.isMuted).toBe(true);
		expect(
			screen.getByRole("button", { name: "Unmute sound" }),
		).toBeInTheDocument();
	});
});
