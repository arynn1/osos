<script lang="ts">
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import Workspace from "#lib/components/algorithm/shared/Workspace.svelte";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({ id, arrival, burst })),
);
</script>

<Workspace
	algorithm="fcfs"
	{processes}
	schedule={() => fcfs(processes)}
	hint="Edit arrival and burst. Results fill in as the clock reaches them."
	onProcessesChange={(next) => (processes = next)}
/>
