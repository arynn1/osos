<script lang="ts">
import ArrowRight from "@lucide/svelte/icons/arrow-right";
import { modesLabel } from "#lib/algorithms/labels.ts";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import type { Algorithm } from "#lib/algorithms/types.ts";
import GanttStrip from "#lib/components/gantt/GanttStrip.svelte";

interface Props {
	algorithm: Algorithm;
	index: number;
}

let { algorithm, index }: Props = $props();

const number = $derived(String(index + 1).padStart(2, "0"));
</script>

<article class="cell" aria-labelledby="cell-{algorithm.slug}">
	<div class="preview">
		<GanttStrip
			segments={algorithm.preview}
			processes={SAMPLE_WORKLOAD}
			label="{algorithm.name} timeline for the sample workload"
		/>
	</div>

	<div class="body">
		<div class="kicker">
			<span class="eyebrow tone-muted modes"
				>{modesLabel(algorithm.modes)}</span
			>
			<span class="eyebrow tone-muted" aria-hidden="true">{number}</span>
		</div>
		<h3 id="cell-{algorithm.slug}" class="name">
			<a class="link" href="/{algorithm.slug}">
				{algorithm.name}
				<ArrowRight class="arrow" size={16} aria-hidden="true" />
			</a>
		</h3>
		<p class="tagline">{algorithm.tagline}</p>
	</div>
</article>

<style>
.cell {
	position: relative;
	display: grid;
	grid-template-rows: auto 1fr;
	height: 100%;
	transition: background-color var(--duration-fast) var(--ease-out);
}

.cell::after {
	content: "";
	position: absolute;
	inset: -1px;
	z-index: var(--z-raised);
	border: 1px solid var(--color-accent);
	opacity: 0;
	pointer-events: none;
	transition: opacity var(--duration-fast) var(--ease-out);
}

.preview {
	padding: var(--space-6) var(--space-6) var(--space-4);
	border-bottom: var(--hairline);
	background: var(--color-surface);
}

.body {
	display: grid;
	align-content: start;
	gap: var(--space-2);
	padding: var(--space-5) var(--space-6) var(--space-6);
}

.kicker {
	display: flex;
	justify-content: space-between;
	gap: var(--space-4);
}

.name {
	font-size: var(--text-lg);
}

.link {
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
}

.link::before {
	content: "";
	position: absolute;
	inset: 0;
}

.link :global(.arrow) {
	color: var(--color-accent);
	opacity: 0;
	transform: translateX(-4px);
	transition:
		opacity var(--duration-fast) var(--ease-out),
		transform var(--duration-fast) var(--ease-out);
}

.tagline {
	font-size: var(--text-sm);
	color: var(--color-text-muted);
}

.cell:hover,
.cell:focus-within {
	background: var(--color-accent-wash);
}

.cell:hover::after,
.cell:focus-within::after {
	opacity: 1;
}

.cell:hover .link :global(.arrow),
.cell:focus-within .link :global(.arrow) {
	opacity: 1;
	transform: none;
}

.link:focus-visible {
	outline: none;
}
</style>
