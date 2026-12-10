<script lang="ts">
import { processColor } from "#lib/algorithms/timeline.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";

interface Props {
	schedule: Schedule;
	time?: number;
	isLive?: boolean;
	isPrinting?: boolean;
}

let { schedule, time, isLive = false, isPrinting = false }: Props = $props();

const total = $derived(schedule.segments.at(-1)?.end ?? 0);
const now = $derived(time ?? total);
const isPlaying = $derived(total > 0 && now < total);
const boundaries = $derived([
	...new Set([0, ...schedule.segments.map((segment) => segment.end)]),
]);
const description = $derived(
	schedule.segments
		.map((segment) =>
			segment.kind === "run"
				? `${segment.process} from ${segment.start} to ${segment.end}`
				: `Idle from ${segment.start} to ${segment.end}`,
		)
		.join(", "),
);

const progress = (start: number, end: number): number =>
	Math.min(Math.max((now - start) / (end - start), 0), 1);
</script>

<figure
	class="timeline"
	data-live={isLive || undefined}
	data-printing={isPrinting || undefined}
>
	<div class="plot">
		{#if isPlaying}
			<span class="playhead" style:--at={now / total} aria-hidden="true"></span>
		{/if}
		<div class="track" role="img" aria-label={description}>
			{#each schedule.segments as segment (segment.start)}
				{@const duration = segment.end - segment.start}
				<span
					class="block"
					data-kind={segment.kind}
					data-future={segment.start >= now || undefined}
					data-current={(segment.start < now && now < segment.end) || undefined}
					style:--grow={duration}
					style:--progress={progress(segment.start, segment.end)}
					style:--block-color={segment.kind === "run"
						? processColor(segment.process)
						: undefined}
				>
					<span class="block-label">
						<span class="block-name"
							>{segment.kind === "run" ? segment.process : "Idle"}</span
						>
						<span class="block-duration numeric">{duration}</span>
					</span>
				</span>
			{/each}
		</div>
	</div>
	<div class="axis" aria-hidden="true">
		{#each boundaries as boundary (boundary)}
			<span
				class="tick numeric"
				data-past={boundary <= now || undefined}
				data-end={boundary === total || undefined}
				style:--at={total === 0 ? 0 : boundary / total}
			>
				{boundary}
			</span>
		{/each}
	</div>
	<figcaption class="export-caption">Simulation time: {now}</figcaption>
</figure>

<style>
.timeline {
	--_empty: var(--color-surface);

	display: grid;
	gap: var(--space-2);
	margin: 0;
}

.export-caption {
	display: none;
}

.plot {
	position: relative;
}

.track {
	display: flex;
	gap: 2px;
	height: clamp(3.5rem, 2.75rem + 2.5vw, 4.5rem);
	padding: 2px;
	border: var(--hairline);
	border-radius: var(--radius);
	background: var(--_empty);
}

.block {
	position: relative;
	flex: var(--grow) 1 0;
	display: grid;
	place-items: center;
	min-width: 0;
	overflow: hidden;
	border-radius: var(--radius);
	container-type: inline-size;
	color: var(--color-on-process);
	background: var(--block-color);
}

.block::after {
	content: "";
	position: absolute;
	inset: -1px;
	background: var(--_empty);
	clip-path: inset(0 0 0 calc(var(--progress) * 100%));
	transition: clip-path var(--duration-normal) var(--ease-out);
}

.block[data-kind="idle"] {
	color: var(--color-text-faint);
	background-color: var(--color-idle);
	background-image: repeating-linear-gradient(
		-45deg,
		var(--color-line) 0 1px,
		transparent 1px var(--hatch-gap)
	);
}

.block-label {
	position: relative;
	z-index: 1;
	display: grid;
	justify-items: center;
	line-height: 1.15;
	white-space: nowrap;
	font-family: var(--font-mono);
}

.block[data-future] {
	background: transparent;
}

.block[data-future] .block-label {
	opacity: 0;
}

.block[data-current] .block-label {
	color: var(--color-text);
	mix-blend-mode: difference;
}

.block-name {
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
}

.block-duration {
	font-size: 0.625rem;
	opacity: 0.75;
}

@container (width < 3.5rem) {
	.block-duration {
		display: none;
	}

	.block-name {
		font-size: var(--text-xs);
	}
}

@container (width < 1.75rem) {
	.block-label {
		display: none;
	}
}

.playhead {
	position: absolute;
	z-index: 2;
	inset-block: -0.5rem;
	left: calc(var(--at) * 100%);
	width: 2px;
	margin-left: -1px;
	background: var(--color-accent);
	transition: left var(--duration-normal) var(--ease-out);
}

.playhead::before {
	content: "";
	position: absolute;
	top: 0;
	left: -3px;
	width: 8px;
	height: 8px;
	background: var(--color-accent);
}

.axis {
	position: relative;
	height: 1.75rem;
	font-family: var(--font-mono);
	font-size: var(--text-xs);
	color: var(--color-text-faint);
}

.tick {
	position: absolute;
	top: 0;
	left: calc(var(--at) * 100%);
	padding-block-start: 0.625rem;
	translate: -50% 0;
	transition: color var(--duration-normal) var(--ease-out);
}

.tick::before {
	content: "";
	position: absolute;
	top: 0;
	left: 50%;
	width: 1px;
	height: 0.375rem;
	background: currentColor;
}

.tick:not([data-past], [data-end]) {
	opacity: 0;
}

.tick[data-past] {
	color: var(--color-text-muted);
}

.tick:first-child {
	translate: 0 0;
}

.tick:first-child::before {
	left: 0;
}

.tick:last-child {
	translate: -100% 0;
}

.tick:last-child::before {
	left: auto;
	right: 0;
}

.timeline[data-live] .block::after,
.timeline[data-live] .playhead {
	transition: none;
}

@media (prefers-reduced-motion: reduce) {
	.block::after,
	.playhead {
		transition: none;
	}
}

.timeline[data-printing] *,
.timeline[data-printing] *::after {
	transition: none;
}

@media print {
	:global(
		body[data-gantt-print]
			*:not(:has([data-printing])):not([data-printing], [data-printing] *)
	) {
		display: none;
	}

	:global(body[data-gantt-print] *) {
		visibility: hidden;
	}

	.timeline[data-printing],
	.timeline[data-printing] * {
		visibility: visible;
	}

	.timeline[data-printing] {
		position: absolute;
		inset: 0 0 auto;
		margin: 0;
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;
	}

	.export-caption {
		display: block;
		padding-block-start: var(--space-2);
		font-family: var(--font-mono);
		font-size: var(--text-xs);
		color: var(--color-text-muted);
	}
}
</style>
