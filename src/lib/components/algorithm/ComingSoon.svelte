<script lang="ts">
import ArrowLeft from "@lucide/svelte/icons/arrow-left";
import Construction from "@lucide/svelte/icons/construction";
import type { Algorithm } from "#lib/algorithms/types.ts";
import Button from "#lib/components/ui/Button.svelte";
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
	<div class="actions">
		<Button href="/#algorithms">
			<ArrowLeft size={16} aria-hidden="true" />
			All algorithms
		</Button>
	</div>
</Frame>

<style>
:global(.coming-soon) {
	display: grid;
	justify-items: center;
	gap: var(--space-4);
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

.actions {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: var(--space-3);
	margin-block-start: var(--space-4);
}
</style>
