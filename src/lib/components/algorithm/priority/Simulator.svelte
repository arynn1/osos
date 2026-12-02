<script lang="ts">
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import Switch from "#lib/components/algorithm/shared/Switch.svelte";
import Workspace from "#lib/components/algorithm/shared/Workspace.svelte";
import { priority } from "#lib/scheduling/priority/scheduler.ts";
import type { Process, ProcessResult } from "#lib/scheduling/shared/types.ts";

let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst, priority }) => ({
		id,
		arrival,
		burst,
		priority,
	})),
);
let preemptive = $state(false);

const priorityOrder = $derived(
	new Map(
		processes.map((process, order) => [
			process.id,
			{ priority: process.priority ?? 20, order },
		]),
	),
);

const compareReady = (a: ProcessResult, b: ProcessResult): number =>
	(priorityOrder.get(a.id)?.priority ?? 1) -
		(priorityOrder.get(b.id)?.priority ?? 1) ||
	a.arrival - b.arrival ||
	(priorityOrder.get(a.id)?.order ?? 0) - (priorityOrder.get(b.id)?.order ?? 0);
</script>

<Workspace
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
