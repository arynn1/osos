<script lang="ts">
import ArrowLeft from "@lucide/svelte/icons/arrow-left";
import { modesLabel } from "#lib/algorithms/labels.ts";
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import type { Algorithm } from "#lib/algorithms/types.ts";
import Aurora from "#lib/components/ui/aurora/Aurora.svelte";
import Button from "#lib/components/ui/Button.svelte";
import Frame from "#lib/components/ui/Frame.svelte";

interface Props {
	algorithm: Algorithm;
}

let { algorithm }: Props = $props();

const number = $derived(
	String(
		ALGORITHMS.findIndex(({ slug }) => slug === algorithm.slug) + 1,
	).padStart(2, "0"),
);
</script>

<header class="intro">
	<Frame class="intro-frame">
		<Aurora />
		<div class="copy">
			<Button href="/#algorithms" size="sm" class="back">
				<ArrowLeft size={14} aria-hidden="true" />
				All algorithms
			</Button>
			<div class="kicker">
				<p class="eyebrow tone-accent">{number} / {algorithm.shortName}</p>
				<p class="eyebrow tone-muted mode">{modesLabel(algorithm.modes)}</p>
			</div>
			<h1 class="name">{algorithm.name}</h1>
			<p class="tagline">{algorithm.tagline}</p>
		</div>
	</Frame>
</header>

<style>
.intro {
	border-bottom: var(--hairline);
}

.intro :global(.intro-frame) {
	min-height: 22rem;
	overflow: hidden;
}

.copy {
	position: relative;
	z-index: 1;
	display: grid;
	align-content: start;
	gap: var(--space-6);
	padding: var(--space-12) var(--gutter) 9rem;
}

.copy :global(.back) {
	justify-self: start;
	background: var(--color-overlay);
}

.name {
	font-size: var(--text-display);
	line-height: var(--leading-display);
	letter-spacing: var(--tracking-display);
}

.kicker {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--space-2) var(--space-4);
}

.tagline {
	font-size: var(--text-lg);
	color: var(--color-text-muted);
}

.mode {
	padding: var(--space-1) var(--space-2);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	background: var(--color-overlay);
}

@media (min-width: 1024px) {
	.intro :global(.intro-frame) {
		min-height: 24rem;
	}

	.copy {
		padding-block: var(--space-16) var(--space-12);
	}
}

@media (prefers-reduced-motion: no-preference) {
	.copy > * {
		animation: rise var(--duration-slow) var(--ease-out) both;
	}

	.copy > :nth-child(2) {
		animation-delay: 80ms;
	}

	.copy > :nth-child(3) {
		animation-delay: 160ms;
	}

	.copy > :nth-child(4) {
		animation-delay: 240ms;
	}
}
</style>
