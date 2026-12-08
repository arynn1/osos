<script lang="ts">
import Algorithms from "#lib/components/landing/algorithms/Algorithms.svelte";
import CompareStrip from "#lib/components/landing/compare-strip/CompareStrip.svelte";
import Hero from "#lib/components/landing/hero/Hero.svelte";
import { pageTitle } from "#lib/site/name.ts";
</script>

<svelte:head>
	<title>{pageTitle()}</title>
</svelte:head>

<Hero />

<Algorithms />

<CompareStrip />
