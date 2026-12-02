<script lang="ts">
import ArrowLeftRight from "@lucide/svelte/icons/arrow-left-right";
import ArrowRight from "@lucide/svelte/icons/arrow-right";
import Repeat2 from "@lucide/svelte/icons/repeat-2";
import { processColor } from "#lib/algorithms/timeline.ts";
import type { Motif, MotifChip, Transfer } from "./motifs.ts";

interface Props {
	motif: Motif;
}

let { motif }: Props = $props();

const TRANSFER_ICONS: Record<Transfer, typeof ArrowRight> = {
	run: ArrowRight,
	preempt: ArrowLeftRight,
	cycle: Repeat2,
};

const Icon = $derived(TRANSFER_ICONS[motif.transfer]);
const description = $derived(
	`${motif.running.id} on the CPU; ${motif.queue.map(({ id }) => id).join(", ")} waiting`,
);
</script>

{#snippet chip(item: MotifChip, extra = "")}
	<span
		class="chip {extra}"
		style:--swatch={processColor(item.id)}
		style:--ticks={item.ticks}
		style:--ran={item.ran && item.ticks ? item.ran / item.ticks : 0}
		data-sized={item.ticks !== undefined || undefined}
	>
		{item.id}
	</span>
{/snippet}

<div class="motif" role="img" aria-label={description}>
	<div class="lane queue">
		<span
			class="eyebrow tone-muted label"
			style:grid-column="1 / {motif.queue.length + 1}"
		>
			Ready
		</span>
		{#each motif.queue as item, index (item.id)}
			{@const column = motif.queue.length - index}
			<span class="queued" style:grid-column={column} style:--order={index}>
				{@render chip(item)}
			</span>
			<span class="caption numeric" style:grid-column={column}>
				{item.caption}
			</span>
		{/each}
	</div>

	<div class="lane transfer">
		<span class="icon"><Icon size={16} aria-hidden="true" /></span>
		{#if motif.note}
			<span class="caption numeric note">{motif.note}</span>
		{/if}
	</div>

	<div class="lane cpu">
		<span class="eyebrow label cpu-label">CPU</span>
		<span class="core">{@render chip(motif.running, "large")}</span>
		<span class="caption numeric">{motif.running.caption}</span>
	</div>
</div>

<style>
.motif {
	--_u: clamp(0.75rem, 5cqi, 1rem);
	--_chip: calc(var(--_u) * 2.5);

	display: grid;
	grid-template-columns: auto auto auto;
	grid-template-rows: auto calc(var(--_u) * 3.5) auto;
	justify-content: center;
	column-gap: var(--_u);
}

.lane {
	display: grid;
	grid-row: 1 / -1;
	grid-template-rows: subgrid;
	align-items: center;
	justify-items: center;
}

.queue {
	grid-auto-columns: auto;
	column-gap: calc(var(--_u) * 0.5);
}

.label {
	grid-row: 1;
	justify-self: start;
	margin-block-end: calc(var(--_u) * 0.5);
	font-size: var(--text-eyebrow);
}

.cpu-label {
	justify-self: center;
	color: var(--color-accent);
}

.queued {
	grid-row: 2;
	transition: translate var(--duration-normal) var(--ease-out);
	transition-delay: calc(var(--order) * 30ms);
}

.caption {
	grid-row: 3;
	margin-block-start: calc(var(--_u) * 0.375);
	font-family: var(--font-mono);
	font-size: 0.625rem;
	line-height: 1;
	white-space: nowrap;
	color: var(--color-text-faint);
}

.chip {
	display: grid;
	place-items: center;
	width: var(--_chip);
	height: var(--_chip);
	border-radius: var(--radius);
	font-family: var(--font-mono);
	font-size: calc(var(--_u) * 0.8125);
	font-weight: var(--weight-medium);
	color: var(--color-on-process);
	background: linear-gradient(
		to right,
		color-mix(in oklch, var(--swatch) 30%, transparent) calc(var(--ran) * 100%),
		var(--swatch) 0
	);
}

.chip[data-sized] {
	width: calc(var(--_u) * (1.5 + var(--ticks) * 0.5));
}

.transfer {
	grid-template-rows: subgrid;
	color: var(--color-text-faint);
}

.icon {
	grid-row: 2;
	display: grid;
	transition: translate var(--duration-normal) var(--ease-out);
}

.note {
	color: var(--color-text-muted);
}

.core {
	grid-row: 2;
	display: grid;
	place-items: center;
	width: calc(var(--_u) * 3.5);
	height: calc(var(--_u) * 3.5);
	border: 1px solid var(--color-accent);
	border-radius: var(--radius);
	background: var(--color-bg);
}

.chip.large {
	--_chip: calc(var(--_u) * 2.75);
}

:global(.cell:hover) .queued,
:global(.cell:focus-within) .queued {
	translate: calc(var(--_u) * 0.25) 0;
}

:global(.cell:hover) .icon,
:global(.cell:focus-within) .icon {
	translate: calc(var(--_u) * 0.125) 0;
	color: var(--color-accent);
}
</style>
