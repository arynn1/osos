<script lang="ts">
import Aurora from "#lib/components/ui/aurora/Aurora.svelte";
import Frame from "#lib/components/ui/Frame.svelte";
</script>

<section class="hero" aria-labelledby="hero-title">
	<Frame class="hero-frame">
		<Aurora />
		<div class="copy">
			<p class="eyebrow tone-accent">01 / CPU scheduling</p>
			<h1 id="hero-title" class="headline">
				<span class="line">Every tick.</span>
				<span class="line">Explained.</span>
			</h1>
			<p class="lead">
				Watch an operating system decide which process runs next, one clock tick
				at a time.
			</p>
		</div>
	</Frame>
</section>

<style>
.hero :global(.hero-frame) {
	min-height: 28rem;
	overflow: hidden;
}

.copy {
	position: relative;
	z-index: 1;
	display: grid;
	align-content: start;
	gap: var(--space-6);
	padding: var(--space-16) var(--gutter) var(--space-12);
}

.headline {
	font-size: var(--text-display);
	line-height: var(--leading-display);
	letter-spacing: var(--tracking-display);
}

.line {
	display: block;
}

.line + .line {
	color: var(--color-text-muted);
}

.lead {
	max-width: 36rem;
	font-size: var(--text-lg);
	color: var(--color-text-muted);
}

@media (min-width: 1024px) {
	.hero :global(.hero-frame) {
		min-height: 30rem;
	}

	.copy {
		gap: var(--space-8);
		padding-block: var(--space-16) var(--space-12);
	}

	.line {
		display: inline;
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
}
</style>
