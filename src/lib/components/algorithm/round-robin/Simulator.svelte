<script lang="ts">
import {
	type AlgorithmSlug,
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import Scrubber from "#lib/components/algorithm/shared/Scrubber.svelte";
import Workspace from "#lib/components/algorithm/shared/Workspace.svelte";
import {
	readyOrder,
	roundRobin,
} from "#lib/scheduling/round-robin/scheduler.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

interface Props {
	algorithm: AlgorithmSlug;
}

let { algorithm }: Props = $props();
let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({ id, arrival, burst })),
);
let quantum = $state(ROUND_ROBIN_QUANTUM);

const formatQuantum = (value: number): string =>
	value === 0 ? "∞" : String(value);

const compareReady = $derived.by(() => {
	try {
		return readyOrder(processes, quantum);
	} catch {
		return undefined;
	}
});
</script>

<Workspace
	{algorithm}
	{processes}
	{quantum}
	schedule={() => roundRobin(processes, quantum)}
	hint="Edit arrival and burst. Results fill in as the clock reaches them."
	{compareReady}
	onProcessesChange={(next) => (processes = next)}
>
	{#snippet control()}
		<span class="eyebrow tone-muted">Quantum</span>
		<Scrubber
			value={quantum}
			min={0}
			max={20}
			format={formatQuantum}
			label="Time quantum"
			onChange={(value) => (quantum = value)}
		/>
	{/snippet}
</Workspace>
