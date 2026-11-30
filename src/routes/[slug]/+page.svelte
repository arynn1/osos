<script lang="ts">
import ComingSoon from "#lib/components/algorithm/ComingSoon.svelte";
import Intro from "#lib/components/algorithm/Intro.svelte";
import HatchBand from "#lib/components/ui/HatchBand.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.algorithm.name} · OS Scheduling Algorithms</title>
	<meta name="description" content={data.algorithm.summary}>
</svelte:head>

<Intro algorithm={data.algorithm} />
<HatchBand />
<ComingSoon algorithm={data.algorithm} />
