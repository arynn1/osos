<script lang="ts">
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import Frame from "#lib/components/ui/Frame.svelte";
import FrameMarks from "#lib/components/ui/FrameMarks.svelte";
import Cell from "./Cell.svelte";
</script>

<section id="algorithms" class="algorithms" aria-labelledby="algorithms-title">
	<Frame class="algorithms-frame">
		<FrameMarks edge="top" />
		<div class="band hatch" aria-hidden="true"></div>
		<div class="head">
			<p class="eyebrow tone-accent">02 / Algorithms</p>
			<h2 id="algorithms-title" class="title">Five ways to share one CPU.</h2>
			<p class="lead">
				Each one schedules the same five processes. Pick one to step through it
				tick by tick.
			</p>
		</div>

		<ul class="grid">
			{#each ALGORITHMS as algorithm, index (algorithm.slug)}
				<li class="slot"><Cell {algorithm} {index} /></li>
			{/each}
		</ul>
	</Frame>
</section>

<style>
.algorithms {
	border-top: var(--hairline);
}

.band {
	height: var(--band-height);
	border-bottom: var(--hairline);
}

.head {
	display: grid;
	gap: var(--space-4);
	padding: var(--space-16) var(--gutter) var(--space-12);
	border-bottom: var(--hairline);
}

.title {
	font-size: var(--text-4xl);
	line-height: var(--leading-tight);
}

.lead {
	max-width: 32rem;
	font-size: var(--text-lg);
	color: var(--color-text-muted);
}

.grid {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
}

.slot {
	border-bottom: var(--hairline);
}

@media (min-width: 640px) {
	.grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.slot:not(:nth-child(2n)) {
		border-right: var(--hairline);
	}
}

@media (min-width: 1024px) {
	.grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.slot:not(:nth-child(2n)) {
		border-right: 0;
	}

	.slot:not(:nth-child(3n)) {
		border-right: var(--hairline);
	}
}
</style>
