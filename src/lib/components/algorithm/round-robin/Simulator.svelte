<script lang="ts">
import {
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import Scrubber from "#lib/components/algorithm/shared/Scrubber.svelte";
import Workspace from "#lib/components/algorithm/shared/Workspace.svelte";
import { roundRobin } from "#lib/scheduling/round-robin/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({ id, arrival, burst })),
);
let quantum = $state(ROUND_ROBIN_QUANTUM);
</script>

<Workspace
	{processes}
	schedule={() => roundRobin(processes, quantum)}
	hint="Edit arrival and burst. Results fill in as the clock reaches them."
	onProcessesChange={(next) => (processes = next)}
>
	{#snippet control()}
		<span class="eyebrow tone-muted">Quantum</span>
		<Scrubber
			value={quantum}
			min={1}
			max={20}
			label="Time quantum"
			onChange={(value) => (quantum = value)}
		/>
	{/snippet}
</Workspace>
