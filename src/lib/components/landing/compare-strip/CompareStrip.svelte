<script lang="ts">
import ArrowRight from "@lucide/svelte/icons/arrow-right";
import ChartGantt from "@lucide/svelte/icons/chart-gantt";
import Frame from "#lib/components/ui/Frame.svelte";
</script>

<Frame as="section" aria-label="Compare algorithms">
	<a class="strip" href="/compare">
		<span class="icon" aria-hidden="true"><ChartGantt size={16} /></span>
		<span class="name">Compare algorithms</span>
		<span class="hint">One workload, all five, side by side.</span>
		<ArrowRight class="arrow" size={16} aria-hidden="true" />
	</a>
</Frame>

<style>
.strip {
	position: relative;
	display: flex;
	align-items: center;
	gap: var(--space-3) var(--space-4);
	margin-top: -1px;
	padding: var(--space-5) var(--gutter);
	border-top: var(--hairline);
	background: var(--color-surface);
	transition: background-color var(--duration-fast) var(--ease-out);
}

.strip::after {
	content: "";
	position: absolute;
	inset: -1px;
	z-index: var(--z-raised);
	border: 1px solid var(--color-accent);
	opacity: 0;
	pointer-events: none;
	transition: opacity var(--duration-fast) var(--ease-out);
}

.icon {
	display: grid;
	flex-shrink: 0;
	place-items: center;
	width: var(--control-height-sm);
	height: var(--control-height-sm);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	color: var(--color-text-muted);
	transition:
		border-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.name {
	font-weight: var(--weight-semibold);
}

.hint {
	font-size: var(--text-sm);
	color: var(--color-text-muted);
}

.strip :global(.arrow) {
	margin-inline-start: auto;
	flex-shrink: 0;
	color: var(--color-accent);
	transition: transform var(--duration-fast) var(--ease-out);
}

.strip:hover,
.strip:focus-visible {
	background: var(--color-accent-wash);
	outline: none;
}

.strip:hover::after,
.strip:focus-visible::after {
	opacity: 1;
}

.strip:hover .icon,
.strip:focus-visible .icon {
	border-color: var(--color-accent);
	color: var(--color-accent);
}

.strip:hover :global(.arrow),
.strip:focus-visible :global(.arrow) {
	transform: translateX(4px);
}

@media (max-width: 479px) {
	.hint {
		display: none;
	}
}
</style>
