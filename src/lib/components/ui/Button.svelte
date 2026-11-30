<script lang="ts">
import type { Snippet } from "svelte";
import type {
	HTMLAnchorAttributes,
	HTMLButtonAttributes,
} from "svelte/elements";

type Variant = "primary" | "outline" | "ghost" | "beam";
type Size = "sm" | "md";

interface CommonProps {
	variant?: Variant;
	size?: Size;
	children: Snippet;
}

type Props = CommonProps &
	(
		| ({ href: string } & HTMLAnchorAttributes)
		| ({ href?: undefined } & HTMLButtonAttributes)
	);

let {
	href,
	variant = "outline",
	size = "md",
	class: className,
	children,
	...rest
}: Props = $props();
</script>

{#if href !== undefined}
	<a
		{href}
		class={["button", className]}
		data-variant={variant}
		data-size={size}
		{...rest as HTMLAnchorAttributes}
	>
		{@render children()}
	</a>
{:else}
	<button
		type="button"
		class={["button", className]}
		data-variant={variant}
		data-size={size}
		{...rest as HTMLButtonAttributes}
	>
		{@render children()}
	</button>
{/if}

<style>
.button {
	--_height: var(--control-height);
	--_pad: var(--space-4);

	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--space-2);
	min-height: var(--_height);
	padding-inline: var(--_pad);
	border: 1px solid transparent;
	border-radius: var(--radius);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	line-height: 1;
	white-space: nowrap;
	user-select: none;
	transition:
		background-color var(--duration-fast) var(--ease-out),
		border-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.button[data-size="sm"] {
	--_height: var(--control-height-sm);
	--_pad: var(--space-3);
}

.button[data-variant="primary"] {
	font-weight: var(--weight-semibold);
	color: var(--color-on-accent);
	background: var(--color-accent);
}

.button[data-variant="outline"] {
	border-color: var(--color-line-strong);
}

.button[data-variant="ghost"] {
	color: var(--color-text-muted);
}

.button[data-variant="beam"] {
	--_beam-opacity: 1;

	position: relative;
	border-color: var(--color-line-strong);
	animation: beam-spin 3.2s linear infinite;
}

.button[data-variant="beam"]::before,
.button[data-variant="beam"]::after {
	content: "";
	position: absolute;
	inset: -1px;
	padding: 1px;
	border-radius: var(--radius);
	pointer-events: none;
	mask:
		linear-gradient(#000 0 0) content-box exclude,
		linear-gradient(#000 0 0);
	transition: opacity var(--duration-fast) var(--ease-out);
}

.button[data-variant="beam"]::after {
	z-index: 2;
	mask:
		conic-gradient(
			from var(--beam-angle),
			transparent 0% 30%,
			oklch(0% 0 0 / 0.1) 36%,
			oklch(0% 0 0 / 0.35) 44%,
			#000 52% 80%,
			oklch(0% 0 0 / 0.35) 86%,
			oklch(0% 0 0 / 0.1) 92%,
			transparent 95% 100%
		)
		intersect,
		linear-gradient(#000 0 0) content-box exclude,
		linear-gradient(#000 0 0);
	opacity: calc(0.75 * var(--_beam-opacity));
	background:
		conic-gradient(
			from var(--beam-angle),
			transparent 0% 54%,
			oklch(100% 0 0 / 0.1) 57%,
			oklch(100% 0 0 / 0.35) 60%,
			oklch(100% 0 0 / 0.7) 63%,
			oklch(100% 0 0 / 0.85) 66%,
			oklch(100% 0 0 / 0.7) 69%,
			oklch(100% 0 0 / 0.35) 72%,
			oklch(100% 0 0 / 0.1) 75%,
			transparent 78% 100%
		),
		radial-gradient(
			ellipse 10px 18px at 0% 70%,
			var(--color-aurora-a),
			transparent
		),
		radial-gradient(
			ellipse 56px 9px at 72% 0%,
			var(--color-aurora-b),
			transparent
		),
		radial-gradient(
			ellipse 40px 7px at 75% 100%,
			var(--color-aurora-c),
			transparent
		),
		radial-gradient(
			ellipse 10px 18px at 100% 28%,
			var(--color-accent),
			transparent
		);
}

.button[data-variant="beam"]::before {
	z-index: 3;
	opacity: calc(0.55 * var(--_beam-opacity));
	filter: blur(8px) brightness(1.5) saturate(1.2);
	background: conic-gradient(
		from var(--beam-angle),
		transparent 0% 62%,
		oklch(100% 0 0 / 0.1) 65%,
		oklch(100% 0 0 / 0.45) 69%,
		oklch(100% 0 0 / 0.85) 70% 70.5%,
		oklch(100% 0 0 / 0.45) 71.5%,
		oklch(100% 0 0 / 0.1) 75%,
		transparent 82%
	);
}

.button :global(svg) {
	flex: none;
	transition: transform var(--duration-fast) var(--ease-out);
}

@media (hover: hover) {
	.button[data-variant="primary"]:hover {
		background: var(--color-accent-hover);
	}

	.button[data-variant="outline"]:hover {
		border-color: var(--color-accent);
		background: var(--color-accent-wash);
	}

	.button[data-variant="beam"]:hover {
		--_beam-opacity: 0;

		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.button[data-variant="ghost"]:hover {
		color: var(--color-text);
		background: var(--color-tint);
	}

	.button:hover :global(svg:last-child:not(:first-child)) {
		transform: translateX(2px);
	}
}

.button[data-variant="primary"]:active {
	background: var(--color-accent-active);
}

.button[data-variant="beam"]:focus-visible {
	--_beam-opacity: 0;

	border-color: var(--color-accent);
	color: var(--color-accent);
}

@property --beam-angle {
	syntax: "<angle>";
	initial-value: 0deg;
	inherits: true;
}

@keyframes beam-spin {
	to {
		--beam-angle: 360deg;
	}
}

@media (prefers-reduced-motion: reduce) {
	.button[data-variant="beam"] {
		animation: none;
	}

	.button[data-variant="beam"]::before {
		opacity: 0;
	}
}

.button:disabled,
.button[aria-disabled="true"] {
	opacity: 0.4;
	pointer-events: none;
}
</style>
