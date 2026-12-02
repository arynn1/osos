<script lang="ts">
import Button from "#lib/components/ui/Button.svelte";
import Frame from "#lib/components/ui/Frame.svelte";
import FrameMarks from "#lib/components/ui/FrameMarks.svelte";
import { SITE_NAME } from "#lib/site/name.ts";

const links = [{ href: "/#compare", label: "Compare" }] as const;
</script>

<header id="top" class="site-header">
	<Frame as="nav" class="bar" aria-label="Main">
		<a class="brand" href="/">
			<span class="mark" aria-hidden="true"></span>
			<span class="name">{SITE_NAME}</span>
		</a>

		<div class="actions">
			<ul class="links">
				{#each links as link (link.href)}
					<li><a class="link" href={link.href}>{link.label}</a></li>
				{/each}
			</ul>
			<Button variant="beam" href="/#algorithms">Explore the algorithms</Button>
		</div>

		<FrameMarks edge="bottom" />
	</Frame>
</header>

<style>
.site-header {
	position: sticky;
	top: 0;
	z-index: var(--z-header);
	border-bottom: var(--hairline);
	background: var(--color-overlay);
	-webkit-backdrop-filter: blur(12px);
	backdrop-filter: blur(12px);
}

.site-header :global(.bar) {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--space-6);
	height: var(--header-height);
	padding-inline: var(--gutter);
}

.brand {
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
	min-height: var(--control-height);
	font-weight: var(--weight-semibold);
	letter-spacing: var(--tracking-tight);
}

.mark {
	width: 0.625rem;
	height: 0.625rem;
	border-radius: var(--radius);
	background: var(--color-accent);
}

/* Line box trimmed to the x-height. */
.name {
	text-box: trim-both ex alphabetic;
}

.actions {
	display: flex;
	align-items: center;
	gap: var(--space-6);
}

.links {
	display: flex;
	gap: var(--space-6);
}

@media (max-width: 479px) {
	.links {
		display: none;
	}
}

.link {
	position: relative;
	display: inline-flex;
	align-items: center;
	min-height: var(--control-height);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-text-muted);
	transition: color var(--duration-fast) var(--ease-out);
}

.link::after {
	content: "";
	position: absolute;
	inset: auto 0 0.5rem;
	height: 1px;
	background: var(--color-accent);
	transform: scaleX(0);
	transform-origin: left;
	transition: transform var(--duration-fast) var(--ease-out);
}

@media (hover: hover) {
	.link:hover {
		color: var(--color-text);
	}

	.link:hover::after {
		transform: scaleX(1);
	}
}
</style>
