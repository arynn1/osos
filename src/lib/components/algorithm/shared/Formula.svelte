<script lang="ts">
import Info from "@lucide/svelte/icons/info";
import { tick } from "svelte";

interface Props {
	term: string;
	formula: string;
}

let { term, formula }: Props = $props();

const GAP = 6;

const id = $props.id();
let isOpen = $state(false);
let trigger = $state<HTMLButtonElement>();
let tooltip = $state<HTMLElement>();
let position = $state({ top: 0, left: 0 });

async function show(): Promise<void> {
	isOpen = true;
	await tick();
	if (!trigger || !tooltip) return;
	const rect = trigger.getBoundingClientRect();
	const width = tooltip.offsetWidth;
	const maxLeft = window.innerWidth - width - GAP;
	position = {
		top: rect.bottom + GAP,
		left: Math.max(Math.min(rect.right - width, maxLeft), GAP),
	};
}

function portal(node: HTMLElement): () => void {
	document.body.append(node);
	return () => node.remove();
}

function hide(): void {
	isOpen = false;
}

/* The hover and tap zone is the enclosing header cell. */
const zone = (): HTMLElement | null | undefined =>
	trigger?.closest("th") ?? trigger?.parentElement;

$effect(() => {
	const target = zone();
	if (!target) return;
	const onEnter = (event: PointerEvent) => {
		if (event.pointerType === "mouse") show();
	};
	const onLeave = (event: PointerEvent) => {
		if (event.pointerType === "mouse") hide();
	};
	target.addEventListener("pointerenter", onEnter);
	target.addEventListener("pointerleave", onLeave);
	target.addEventListener("click", show);
	return () => {
		target.removeEventListener("pointerenter", onEnter);
		target.removeEventListener("pointerleave", onLeave);
		target.removeEventListener("click", show);
	};
});

$effect(() => {
	if (!isOpen) return;
	const onKeydown = (event: KeyboardEvent) => {
		if (event.key === "Escape") hide();
	};
	const onPointerDown = (event: PointerEvent) => {
		if (!zone()?.contains(event.target as Node)) hide();
	};
	window.addEventListener("keydown", onKeydown);
	window.addEventListener("pointerdown", onPointerDown);
	window.addEventListener("scroll", hide, true);
	return () => {
		window.removeEventListener("keydown", onKeydown);
		window.removeEventListener("pointerdown", onPointerDown);
		window.removeEventListener("scroll", hide, true);
	};
});
</script>

<button
	bind:this={trigger}
	type="button"
	class="trigger"
	aria-label="Formula"
	aria-describedby={id}
	data-open={isOpen || undefined}
	onfocus={show}
	onblur={hide}
>
	<Info size={12} strokeWidth={2} aria-hidden="true" />
</button>
<span
	{@attach portal}
	bind:this={tooltip}
	{id}
	role="tooltip"
	class="tooltip"
	hidden={!isOpen}
	style:top="{position.top}px"
	style:left="{position.left}px"
>
	<span class="term">{term}</span> = {formula}
</span>

<style>
.trigger {
	position: relative;
	display: inline-grid;
	place-items: center;
	color: var(--color-text-faint);
	-webkit-tap-highlight-color: transparent;
	transition: color var(--duration-fast) var(--ease-out);
}

.trigger::before {
	content: "";
	position: absolute;
	inset: -0.625rem;
}

.trigger[data-open] {
	color: var(--color-accent);
}

@media (hover: hover) {
	.trigger:hover {
		color: var(--color-accent);
	}
}

.tooltip {
	position: fixed;
	z-index: var(--z-header);
	padding: var(--space-2) var(--space-3);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	font-family: var(--font-mono);
	font-size: var(--text-xs);
	letter-spacing: normal;
	text-transform: none;
	white-space: nowrap;
	color: var(--color-text-muted);
	background: var(--color-surface-raised);
	pointer-events: none;
}

.tooltip[hidden] {
	display: none;
}

.term {
	color: var(--color-text);
}
</style>
