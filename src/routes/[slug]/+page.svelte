<script lang="ts">
import ComingSoon from "#lib/components/algorithm/ComingSoon.svelte";
import Intro from "#lib/components/algorithm/Intro.svelte";
import { ALGORITHM_PAGES } from "#lib/components/algorithm/pages.ts";
import HatchBand from "#lib/components/ui/HatchBand.svelte";
import { pageTitle } from "#lib/site/name.ts";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

const Body = $derived(ALGORITHM_PAGES[data.algorithm.slug]);
</script>

<svelte:head>
	<title>{pageTitle(data.algorithm.shortName)}</title>
	<meta name="description" content={data.algorithm.summary}>
</svelte:head>

<Intro algorithm={data.algorithm} />
<HatchBand />

{#if Body}
	<Body algorithm={data.algorithm.slug} />
{:else}
	<ComingSoon algorithm={data.algorithm} />
{/if}
