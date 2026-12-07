<script lang="ts">
import Compare from "#lib/components/compare/Compare.svelte";
import Algorithms from "#lib/components/landing/algorithms/Algorithms.svelte";
import Hero from "#lib/components/landing/hero/Hero.svelte";
import { pageTitle } from "#lib/site/name.ts";
</script>

<svelte:head>
	<title>{pageTitle()}</title>
</svelte:head>

<Hero />

<Algorithms />

<Compare />
