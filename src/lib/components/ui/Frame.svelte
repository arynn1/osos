<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

type Tag = "div" | "section" | "header" | "footer" | "nav" | "article";

interface Props extends HTMLAttributes<HTMLElement> {
	as?: Tag;
	children: Snippet;
}

let { as = "div", class: className, children, ...rest }: Props = $props();
</script>

<svelte:element this={as} class={["frame", className]} {...rest}>
	{@render children()}
</svelte:element>

<style>
.frame {
	position: relative;
	width: 100%;
	max-width: var(--frame-max);
	margin-inline: auto;
	border-inline: var(--hairline);
}
</style>
