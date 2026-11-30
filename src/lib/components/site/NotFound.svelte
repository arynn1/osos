<script lang="ts">
import ArrowLeft from "@lucide/svelte/icons/arrow-left";
import SearchX from "@lucide/svelte/icons/search-x";
import TriangleAlert from "@lucide/svelte/icons/triangle-exclamation-point";
import Button from "#lib/components/ui/Button.svelte";
import Frame from "#lib/components/ui/Frame.svelte";

interface Props {
	status: number;
}

let { status }: Props = $props();

const isMissing = $derived(status === 404);
</script>

<Frame as="section" class="not-found" aria-labelledby="not-found-title">
	<div class="slot" aria-hidden="true">
		{#if isMissing}
			<SearchX size={20} strokeWidth={1.5} />
		{:else}
			<TriangleAlert size={20} strokeWidth={1.5} />
		{/if}
	</div>
	<p class="code numeric">{status}</p>
	<h1 id="not-found-title" class="title">
		{isMissing ? "Page not found." : "Something went wrong."}
	</h1>
	<p class="lead">
		{isMissing
			? "This page doesn’t exist or has moved."
			: "The page hit an error while loading."}
	</p>
	<Button href="/">
		<ArrowLeft size={16} aria-hidden="true" />
		Go back home
	</Button>
</Frame>

<style>
:global(.not-found) {
	display: grid;
	align-content: center;
	justify-items: center;
	gap: var(--space-4);
	min-height: 32rem;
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

.code {
	font-family: var(--font-mono);
	font-size: var(--text-display);
	font-weight: var(--weight-medium);
	line-height: 1;
	letter-spacing: var(--tracking-tight);
	color: var(--color-accent);
}

.title {
	font-size: var(--text-3xl);
	line-height: var(--leading-tight);
}

.lead {
	max-width: 28rem;
	margin-block-end: var(--space-4);
	color: var(--color-text-muted);
}
</style>
