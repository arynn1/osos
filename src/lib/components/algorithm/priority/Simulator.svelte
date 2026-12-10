<script lang="ts">
import {
	type AlgorithmSlug,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import Switch from "#lib/components/algorithm/shared/Switch.svelte";
import Workspace from "#lib/components/algorithm/shared/Workspace.svelte";
import { priority, readyOrder } from "#lib/scheduling/priority/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

interface Props {
	algorithm: AlgorithmSlug;
}

let { algorithm }: Props = $props();
let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst, priority }) => ({
		id,
		arrival,
		burst,
		priority,
	})),
);
let preemptive = $state(false);

const compareReady = $derived(readyOrder(processes));
const workspaceAlgorithm = $derived(
	algorithm === "priority"
		? (`${algorithm}-${preemptive ? "preemptive" : "non-preemptive"}` as const)
		: algorithm,
);
</script>

<Workspace
	algorithm={workspaceAlgorithm}
	{processes}
	schedule={() => priority(processes, preemptive)}
	hint="Edit arrival, burst, and priority. Results fill in as the clock reaches them."
	{compareReady}
	showPriority
	onProcessesChange={(next) => (processes = next)}
>
	{#snippet control()}
		<span class="eyebrow tone-muted mode-label">
			{preemptive ? "Preemptive" : "Non-preemptive"}
		</span>
		<Switch
			checked={preemptive}
			label="Preemptive scheduling"
			onChange={(value) => (preemptive = value)}
		/>
	{/snippet}
</Workspace>

<style>
.mode-label {
	min-inline-size: 11em;
	text-align: end;
}
</style>
