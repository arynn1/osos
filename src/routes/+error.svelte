<script lang="ts">
import NotFound from "#lib/components/site/NotFound.svelte";
import { page } from "$app/state";
</script>

<svelte:head>
	<title>
		{page.status === 404 ? "Not found" : "Error"} · OS Scheduling Algorithms
	</title>
</svelte:head>

<NotFound status={page.status} />
