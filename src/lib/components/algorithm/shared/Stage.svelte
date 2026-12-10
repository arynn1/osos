<script lang="ts">
import { flip } from "svelte/animate";
import { cubicOut } from "svelte/easing";
import { crossfade, fade } from "svelte/transition";
import { processColor } from "#lib/algorithms/timeline.ts";
import type { Snapshot } from "#lib/scheduling/shared/snapshot.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";

interface Props {
	schedule: Schedule;
	snapshot: Snapshot;
	time?: number;
}

let { schedule, snapshot, time }: Props = $props();

const MOVE_MS = 450;
const CROWDED_AT = 8;

const prefersReducedMotion = (): boolean =>
	typeof window !== "undefined" &&
	(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

const duration = prefersReducedMotion() ? 0 : MOVE_MS;
const fadeOut = duration / 3;
const [send, receive] = crossfade({
	duration,
	easing: cubicOut,
	fallback: (node) => fade(node, { duration }),
});

const withStatus = (status: string) =>
	schedule.results.filter(({ id }) => snapshot.statuses.get(id) === status);

const arriving = $derived(
	withStatus("pending").toSorted((a, b) => a.arrival - b.arrival),
);
const done = $derived(
	withStatus("done").toSorted((a, b) => a.completion - b.completion),
);
const running = $derived(snapshot.running ? [snapshot.running] : []);

const ranBy = (at: number): number =>
	schedule.segments.reduce(
		(sum, segment) =>
			segment.kind === "run" && segment.process === snapshot.running
				? sum +
					Math.min(Math.max(at - segment.start, 0), segment.end - segment.start)
				: sum,
		0,
	);

const ran = $derived(ranBy(snapshot.time));
const progress = $derived(
	ranBy(Math.max(time ?? snapshot.time, snapshot.time)),
);
const burst = $derived(
	schedule.results.find(({ id }) => id === snapshot.running)?.burst ?? 0,
);
</script>

<div
	class="stage"
	data-crowded={schedule.results.length > CROWDED_AT || undefined}
>
	<section class="lane arriving" aria-label="Arriving">
		<h3 class="eyebrow tone-muted lane-title">Arriving</h3>
		<ol class="chips">
			{#each arriving as process (process.id)}
				<li class="slot" animate:flip={{ duration }}>
					<span
						class="chip"
						style:--swatch={processColor(process.id)}
						in:receive={{ key: process.id }}
						out:send={{ key: process.id }}
					>
						{process.id}
					</span>
					<span
						class="caption numeric"
						in:fade={{ duration }}
						out:fade={{ duration: fadeOut }}
					>
						t = {process.arrival}
					</span>
				</li>
			{:else}
				<li class="slot placeholder">
					<span class="chip ghost" aria-hidden="true"></span>
					<span class="caption">All arrived</span>
				</li>
			{/each}
		</ol>
	</section>

	<section class="lane ready" aria-label="Ready queue">
		<h3 class="eyebrow tone-muted lane-title">Ready queue</h3>
		<ol class="chips queue">
			{#each snapshot.ready as id, position (id)}
				<li class="slot">
					<span
						class="chip"
						style:--swatch={processColor(id)}
						in:receive={{ key: id }}
						out:send={{ key: id }}
					>
						{id}
					</span>
					<span
						class="caption"
						data-next={position === 0 || undefined}
						in:fade={{ duration }}
						out:fade={{ duration: fadeOut }}
					>
						{position === 0 ? "Next" : ""}
					</span>
				</li>
			{:else}
				<li class="slot placeholder">
					<span class="chip ghost" aria-hidden="true"></span>
					<span class="caption">No one waiting</span>
				</li>
			{/each}
		</ol>
	</section>

	<section
		class="lane cpu"
		aria-label="CPU"
		data-busy={running.length > 0 || undefined}
	>
		<h3 class="eyebrow lane-title cpu-title">CPU</h3>
		<div class="core">
			{#each running as id (id)}
				<div class="occupant" style:--swatch={processColor(id)}>
					<span
						class="chip large"
						in:receive={{ key: id }}
						out:send={{ key: id }}
					>
						{id}
					</span>
					<span
						class="meter"
						aria-hidden="true"
						in:fade={{ duration }}
						out:fade={{ duration: fadeOut }}
					>
						<span
							class="meter-fill"
							style:--fill={burst === 0 ? 0 : Math.min(progress / burst, 1)}
						></span>
					</span>
					<span
						class="caption numeric"
						in:fade={{ duration }}
						out:fade={{ duration: fadeOut }}
					>
						{ran} of {burst}
					</span>
				</div>
			{:else}
				<div class="occupant">
					<span class="chip large ghost" aria-hidden="true"></span>
					<span class="meter" aria-hidden="true"></span>
					<span class="caption">Idle</span>
				</div>
			{/each}
		</div>
	</section>

	<section class="lane done" aria-label="Done">
		<h3 class="eyebrow tone-muted lane-title">Done</h3>
		<ol class="chips">
			{#each done as process (process.id)}
				<li class="slot" animate:flip={{ duration }}>
					<span
						class="chip"
						style:--swatch={processColor(process.id)}
						in:receive={{ key: process.id }}
						out:send={{ key: process.id }}
					>
						{process.id}
					</span>
					<span
						class="caption numeric"
						in:fade={{ duration }}
						out:fade={{ duration: fadeOut }}
					>
						t = {process.completion}
					</span>
				</li>
			{:else}
				<li class="slot placeholder">
					<span class="chip ghost" aria-hidden="true"></span>
					<span class="caption">None finished</span>
				</li>
			{/each}
		</ol>
	</section>
</div>

<style>
.stage {
	--_chip: 2.5rem;
	--_row: calc(var(--_chip) + var(--space-1) + 0.875rem);
	--_area: calc(2 * var(--_row) + var(--space-2));
	--_occupant: calc(3.5rem + 2px + 0.875rem + 2 * var(--space-2));

	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	border-bottom: var(--hairline);
}

.lane {
	position: relative;
	display: grid;
	grid-template-rows: auto var(--_area);
	gap: var(--space-3);
	padding: var(--space-4);
}

.ready,
.cpu {
	grid-column: 1 / -1;
	border-bottom: var(--hairline);
}

.ready {
	order: -1;
	grid-template-rows: auto var(--_area);
}

.cpu {
	order: -2;
	grid-template-rows: auto var(--_occupant);
}

.done {
	border-left: var(--hairline);
}

.chips {
	display: flex;
	flex-wrap: wrap;
	align-content: center;
	align-items: flex-start;
	gap: var(--space-2);
}

.queue {
	flex-direction: row-reverse;
}

.slot {
	display: grid;
	grid-template-rows: var(--_chip) 0.875rem;
	justify-items: center;
	gap: var(--space-1);
}

.chip {
	display: grid;
	place-items: center;
	width: var(--_chip);
	height: var(--_chip);
	border-radius: var(--radius);
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-on-process);
	background: var(--swatch);
}

.arriving .chip {
	color: var(--swatch);
	background: transparent;
	box-shadow: inset 0 0 0 1px var(--swatch);
}

.done .chip {
	color: var(--color-text-muted);
	background: color-mix(in oklch, var(--swatch) 18%, transparent);
}

.caption {
	font-family: var(--font-mono);
	font-size: 0.625rem;
	line-height: 0.875rem;
	white-space: nowrap;
	color: var(--color-text-faint);
}

.chip.ghost {
	border: 1px dashed var(--color-line-strong);
	background: repeating-linear-gradient(
		-45deg,
		var(--color-line) 0 1px,
		transparent 1px 5px
	);
}

.placeholder {
	flex: 1;
	justify-items: center;
}

.placeholder .caption {
	color: var(--color-text-faint);
}

.caption[data-next] {
	color: var(--color-accent);
}

.cpu {
	background: var(--color-surface);
}

.cpu::after {
	content: "";
	position: absolute;
	inset: -1px;
	border: 1px solid var(--color-accent);
	opacity: 0;
	pointer-events: none;
	transition: opacity var(--duration-normal) var(--ease-out);
}

.cpu[data-busy]::after {
	opacity: 1;
}

.cpu-title {
	color: var(--color-accent);
}

.core {
	display: grid;
	place-items: center;
}

.core > * {
	grid-area: 1 / 1;
}

.occupant {
	display: grid;
	grid-template-rows: 3.5rem 2px 0.875rem;
	align-content: center;
	justify-items: center;
	gap: var(--space-2);
	width: 100%;
}

.chip.large {
	width: 3.5rem;
	height: 3.5rem;
	font-size: var(--text-base);
}

.meter {
	width: min(100%, 7rem);
	height: 2px;
	overflow: hidden;
	background: var(--color-line);
}

.meter-fill {
	display: block;
	height: 100%;
	background: var(--color-accent);
	transform: scaleX(var(--fill));
	transform-origin: left;
}

@media (max-width: 639px), (min-width: 1024px) and (max-width: 1279px) {
	.stage[data-crowded] {
		--_area: calc(3 * var(--_row) + 2 * var(--space-2));
	}
}

@media (max-width: 479px) {
	.stage {
		--_chip: 2rem;
	}

	.chip {
		font-size: var(--text-xs);
	}
}

@media (min-width: 1024px) {
	.stage {
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr) minmax(0, 1.1fr) minmax(
				0,
				1fr
			);
	}

	.lane,
	.ready,
	.cpu {
		grid-column: auto;
		grid-template-rows: auto var(--_area);
		border-bottom: 0;
	}

	.ready,
	.cpu {
		order: 0;
	}

	.lane + .lane {
		border-left: var(--hairline);
	}
}
</style>
