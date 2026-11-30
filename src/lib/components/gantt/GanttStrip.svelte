<script lang="ts">
import { processColor } from "#lib/algorithms/timeline.ts";
import type { SampleProcess, Segment } from "#lib/algorithms/types.ts";

interface Props {
	segments: readonly Segment[];
	processes: readonly SampleProcess[];
	label: string;
}

let { segments, processes, label }: Props = $props();

const total = $derived(segments.at(-1)?.end ?? 0);
const ticks = $derived(
	Array.from({ length: Math.floor(total / 2) + 1 }, (_, index) => index * 2),
);
const runsFor = (id: string): readonly Segment[] =>
	segments.filter((segment) => segment.process === id);
</script>

<div class="strip" role="img" aria-label={label}>
	{#each processes as process (process.id)}
		<span class="name">{process.id}</span>
		<div class="lane">
			{#each runsFor(process.id) as run (run.start)}
				<span
					class="bar"
					style:--start={run.start / total}
					style:--length={(run.end - run.start) / total}
					style:--bar-color={processColor(process.id)}
				></span>
			{/each}
		</div>
	{/each}
	<div class="axis" aria-hidden="true">
		{#each ticks as tick (tick)}
			<span class="tick" style:--at={tick / total}>{tick}</span>
		{/each}
	</div>
</div>

<style>
.strip {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr);
	column-gap: var(--space-3);
	row-gap: var(--space-1);
	align-items: center;
	width: 100%;
}

.name,
.axis {
	font-family: var(--font-mono);
	font-size: 0.625rem;
	color: var(--color-text-faint);
	font-variant-numeric: tabular-nums;
}

.lane {
	position: relative;
	height: 0.875rem;
	border-bottom: 1px dashed var(--color-line);
}

.bar {
	position: absolute;
	inset-block: 1px;
	left: calc(var(--start) * 100% + 1px);
	width: calc(var(--length) * 100% - 2px);
	border-radius: var(--radius);
	background: var(--bar-color);
}

.axis {
	grid-column: 2;
	position: relative;
	height: 1.25em;
	margin-block-start: var(--space-1);
}

.tick {
	position: absolute;
	left: calc(var(--at) * 100%);
	translate: -50% 0;
}

.tick:first-child {
	translate: 0 0;
}

.tick:last-child {
	translate: -100% 0;
}
</style>
