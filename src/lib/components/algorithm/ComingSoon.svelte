<script lang="ts">
import Construction from "@lucide/svelte/icons/construction";
import type { Algorithm } from "#lib/algorithms/types.ts";
import Frame from "#lib/components/ui/Frame.svelte";

interface Props {
	algorithm: Algorithm;
}

let { algorithm }: Props = $props();
</script>

<Frame as="section" class="coming-soon" aria-labelledby="coming-soon-title">
	<div class="slot" aria-hidden="true">
		<Construction size={20} strokeWidth={1.5} />
	</div>
	<p class="eyebrow tone-muted">Simulator in progress</p>
	<h2 id="coming-soon-title" class="title">
		The {algorithm.shortName} simulator is on its way.
	</h2>
	<p class="lead">{algorithm.summary}</p>
</Frame>

<style>
/* Min heights match the FCFS simulator at each breakpoint. */
:global(.coming-soon) {
	display: grid;
	align-content: center;
	justify-items: center;
	gap: var(--space-4);
	min-height: 74.5rem;
	padding: var(--space-20) var(--gutter);
	text-align: center;
}

.slot {
	display: grid;
	place-items: center;
	width: 3.5rem;
	height: 3.5rem;
	margin-block-end: var(--space-2);
	border: 1px dashed var(--color-line-strong);
	border-radius: var(--radius);
	color: var(--color-text-muted);
	background: repeating-linear-gradient(
		-45deg,
		var(--color-line) 0 1px,
		transparent 1px 5px
	);
}

.title {
	max-width: 32rem;
	font-size: var(--text-3xl);
	line-height: var(--leading-tight);
}

.lead {
	max-width: 32rem;
	color: var(--color-text-muted);
}

@media (min-width: 640px) {
	:global(.coming-soon) {
		min-height: 70.5rem;
	}
}

@media (min-width: 1024px) {
	:global(.coming-soon) {
		min-height: 54rem;
	}
}
</style>
