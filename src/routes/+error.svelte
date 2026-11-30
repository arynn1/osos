<script lang="ts">
import NotFound from "#lib/components/site/NotFound.svelte";
import { pageTitle } from "#lib/site/name.ts";
import { page } from "$app/state";
</script>

<svelte:head>
	<title>{pageTitle(page.status === 404 ? "Not found" : "Error")}</title>
</svelte:head>

<NotFound status={page.status} />
