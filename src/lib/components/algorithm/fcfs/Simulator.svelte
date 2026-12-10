<script lang="ts">
import {
	type AlgorithmSlug,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import Workspace from "#lib/components/algorithm/shared/Workspace.svelte";
import { fcfs } from "#lib/scheduling/fcfs/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

interface Props {
	algorithm: AlgorithmSlug;
}

let { algorithm }: Props = $props();
let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({ id, arrival, burst })),
);
</script>

<Workspace
	{algorithm}
	{processes}
	schedule={() => fcfs(processes)}
	hint="Edit arrival and burst. Results fill in as the clock reaches them."
	onProcessesChange={(next) => (processes = next)}
/>
