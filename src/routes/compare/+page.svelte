<script lang="ts">
import Compare from "#lib/components/compare/Compare.svelte";
import { pageTitle } from "#lib/site/name.ts";
</script>

<svelte:head>
	<title>{pageTitle("Compare")}</title>
	<meta
		name="description"
		content="Run every CPU scheduling algorithm against the same workload and compare their averages side by side."
	>
</svelte:head>

<Compare />
