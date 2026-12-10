<script lang="ts">
import {
	findPreset,
	PRESETS,
	presetProcesses,
} from "#lib/algorithms/presets.ts";
import type { SampleProcess } from "#lib/algorithms/types.ts";
import Select from "#lib/components/ui/Select.svelte";
import type { Process } from "#lib/scheduling/shared/types.ts";

interface Props {
	processes: readonly Process[];
	showPriority?: boolean;
	onLoad: (next: Process[]) => void;
}

let { processes, showPriority = false, onLoad }: Props = $props();

const OPTIONS = PRESETS.map(({ key, name, description }) => ({
	value: key,
	label: name,
	description,
}));

const toProcess = ({ id, arrival, burst, priority }: SampleProcess): Process =>
	showPriority ? { id, arrival, burst, priority } : { id, arrival, burst };

const matches = (presetProcesses: readonly SampleProcess[]): boolean =>
	presetProcesses.length === processes.length &&
	presetProcesses.every((preset, index) => {
		const current = processes[index];
		return (
			current !== undefined &&
			current.id === preset.id &&
			current.arrival === preset.arrival &&
			current.burst === preset.burst &&
			(!showPriority || current.priority === preset.priority)
		);
	});

const selected = $derived(
	PRESETS.find((preset) => matches(presetProcesses(preset, processes.length)))
		?.key ?? "",
);

function load(key: string): void {
	const preset = findPreset(key);
	if (preset) onLoad(presetProcesses(preset, processes.length).map(toProcess));
}
</script>

<span class="picker">
	<span class="eyebrow tone-muted" aria-hidden="true">Scenario</span>
	<Select
		options={OPTIONS}
		value={selected}
		label="Scenario"
		placeholder="Custom"
		onChange={load}
	/>
</span>

<style>
.picker {
	display: flex;
	align-items: center;
	gap: var(--space-3);
}

.picker > :global(.select) {
	flex: 1 1 auto;
	min-inline-size: 0;
}
</style>
