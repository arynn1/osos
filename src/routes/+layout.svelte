<script lang="ts">
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "#lib/styles/tokens.css";
import "#lib/styles/global.css";
import type { Snippet } from "svelte";
import SiteFooter from "#lib/components/site/SiteFooter.svelte";
import SiteHeader from "#lib/components/site/SiteHeader.svelte";

let { children }: { children: Snippet } = $props();
</script>

<SiteHeader />
<main>
	{@render children()}
</main>
<SiteFooter />
