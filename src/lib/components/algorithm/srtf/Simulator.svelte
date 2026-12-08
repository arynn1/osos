<script lang="ts">
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import Workspace from "#lib/components/algorithm/shared/Workspace.svelte";
import type { Process } from "#lib/scheduling/shared/types.ts";
import { readyOrder, srtf } from "#lib/scheduling/srtf/scheduler.ts";

let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({ id, arrival, burst })),
);

const compareReady = $derived(readyOrder(processes));
</script>

<Workspace
	algorithm="srtf"
	{processes}
	schedule={() => srtf(processes)}
	hint="Edit arrival and burst. Results fill in as the clock reaches them."
	{compareReady}
	onProcessesChange={(next) => (processes = next)}
/>
