<script lang="ts">
import ChevronLeft from "@lucide/svelte/icons/chevron-left";
import ChevronRight from "@lucide/svelte/icons/chevron-right";
import Pause from "@lucide/svelte/icons/pause";
import Play from "@lucide/svelte/icons/play";
import Volume2 from "@lucide/svelte/icons/volume-2";
import VolumeX from "@lucide/svelte/icons/volume-x";
import type { Snippet } from "svelte";
import type { Playback } from "./playback.svelte.ts";
import { sound } from "./sound.svelte.ts";

interface Props {
	playback: Playback;
	actions?: Snippet;
}

let { playback, actions }: Props = $props();

$effect(() => sound.restore());

const fill = $derived(
	playback.end === 0 ? 0 : (playback.time / playback.end) * 100,
);
</script>

<div class="controls" data-actions={actions ? "" : undefined}>
	<button
		type="button"
		class="control play"
		aria-label={playback.isPlaying ? "Pause" : "Play"}
		disabled={playback.end === 0}
		onclick={() => {
			sound.unlock();
			playback.toggle();
		}}
	>
		{#if playback.isPlaying}
			<Pause size={16} strokeWidth={0} fill="currentColor" aria-hidden="true" />
		{:else}
			<Play size={16} strokeWidth={0} fill="currentColor" aria-hidden="true" />
		{/if}
	</button>

	<input
		class="scrubber"
		type="range"
		min="0"
		max={playback.end}
		step="any"
		aria-label="Time"
		aria-valuetext="t = {playback.tick} of {playback.end}"
		value={playback.time}
		style:--fill="{fill}%"
		oninput={(event) => playback.seek(event.currentTarget.valueAsNumber)}
	>

	<output class="clock numeric" aria-hidden="true">
		{playback.tick}<span class="of">&thinsp;/&thinsp;{playback.end}</span>
	</output>

	<div class="steps">
		<button
			type="button"
			class="control"
			aria-label="Previous tick"
			disabled={playback.time <= 0}
			onclick={() => {
				sound.unlock();
				playback.step(-1);
			}}
		>
			<ChevronLeft size={16} aria-hidden="true" />
		</button>
		<button
			type="button"
			class="control"
			aria-label="Next tick"
			disabled={playback.time >= playback.end}
			onclick={() => {
				sound.unlock();
				playback.step(1);
			}}
		>
			<ChevronRight size={16} aria-hidden="true" />
		</button>
	</div>

	<button
		type="button"
		class="control mute"
		aria-label={sound.isMuted ? "Unmute sound" : "Mute sound"}
		data-muted={sound.isMuted || undefined}
		onclick={() => sound.toggle()}
	>
		{#if sound.isMuted}
			<VolumeX size={16} aria-hidden="true" />
		{:else}
			<Volume2 size={16} aria-hidden="true" />
		{/if}
	</button>

	{#if actions}
		<div class="actions">{@render actions()}</div>
	{/if}
</div>

<style>
.controls {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr) auto auto auto;
	align-items: center;
	gap: var(--space-4);
	padding: var(--space-4) var(--gutter);
}

.controls[data-actions] {
	grid-template-columns: auto minmax(0, 1fr) auto auto auto auto;
}

.steps,
.actions {
	display: flex;
}

.control {
	display: grid;
	place-items: center;
	width: var(--control-height);
	height: var(--control-height);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	transition:
		background-color var(--duration-fast) var(--ease-out),
		border-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.control:disabled {
	opacity: 0.35;
}

.steps .control + .control {
	margin-inline-start: -1px;
}

.control.mute[data-muted] {
	color: var(--color-text-faint);
}

.control.play {
	border-color: transparent;
	color: var(--color-on-accent);
	background: var(--color-accent);
}

.scrubber {
	height: 2px;
	margin: 0;
	background: linear-gradient(
		to right,
		var(--color-accent) var(--fill),
		var(--color-line-strong) var(--fill)
	);
	appearance: none;
	cursor: pointer;
}

.scrubber::-webkit-slider-thumb {
	width: 0.75rem;
	height: 0.75rem;
	border: 0;
	border-radius: var(--radius);
	background: var(--color-accent);
	appearance: none;
}

.scrubber::-moz-range-thumb {
	width: 0.75rem;
	height: 0.75rem;
	border: 0;
	border-radius: var(--radius);
	background: var(--color-accent);
}

.clock {
	inline-size: 5.5rem;
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	text-align: end;
}

.of {
	color: var(--color-text-faint);
}

.scrubber:focus-visible {
	outline-offset: 6px;
}

@media (hover: hover) {
	.control:not(:disabled, .play):hover {
		position: relative;
		border-color: var(--color-accent);
		background: var(--color-accent-wash);
	}

	.control.play:not(:disabled):hover {
		background: var(--color-accent-hover);
	}
}

@media (max-width: 639px) {
	.controls {
		grid-template-columns: auto auto minmax(0, 1fr) auto;
		grid-template-areas:
			"scrub scrub scrub clock"
			"play mute . steps";
		row-gap: var(--space-4);
		padding-block: var(--space-5) var(--space-4);
	}

	.play {
		grid-area: play;
	}

	.scrubber {
		grid-area: scrub;
	}

	.clock {
		grid-area: clock;
		justify-self: end;
		inline-size: 4rem;
	}

	.steps {
		grid-area: steps;
	}

	.mute {
		grid-area: mute;
	}

	.controls[data-actions] {
		grid-template-columns: auto auto auto minmax(0, 1fr) auto;
		grid-template-areas:
			"scrub scrub scrub scrub clock"
			"play actions mute . steps";
	}

	.actions {
		grid-area: actions;
	}
}
</style>
