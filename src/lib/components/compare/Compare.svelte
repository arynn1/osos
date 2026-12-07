<script lang="ts">
import Plus from "@lucide/svelte/icons/plus";
import X from "@lucide/svelte/icons/x";
import { untrack } from "svelte";
import {
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import { processColor, processNumber } from "#lib/algorithms/timeline.ts";
import PlaybackControls from "#lib/components/algorithm/shared/PlaybackControls.svelte";
import { Playback } from "#lib/components/algorithm/shared/playback.svelte.ts";
import Scrubber from "#lib/components/algorithm/shared/Scrubber.svelte";
import Switch from "#lib/components/algorithm/shared/Switch.svelte";
import TimelineChart from "#lib/components/gantt/TimelineChart.svelte";
import Frame from "#lib/components/ui/Frame.svelte";
import { compareAlgorithms } from "#lib/scheduling/shared/compare.ts";
import type { Process } from "#lib/scheduling/shared/types.ts";

const MAX_PROCESSES = 8;
const MAX_ARRIVAL = 30;
const MAX_BURST = 20;
const MAX_PRIORITY = 20;

let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst, priority }) => ({
		id,
		arrival,
		burst,
		priority,
	})),
);
let quantum = $state(ROUND_ROBIN_QUANTUM);
let priorityPreemptive = $state(false);

const formatQuantum = (value: number): string =>
	value === 0 ? "∞" : String(value);

const rows = $derived(
	compareAlgorithms(processes, { quantum, priorityPreemptive }),
);

const playback = new Playback();

const makespan = $derived(
	Math.max(0, ...rows.map((row) => row.schedule?.segments.at(-1)?.end ?? 0)),
);

$effect(() => {
	const end = makespan;
	untrack(() => playback.load(end));
});

$effect(() => () => playback.destroy());

type Field = "arrival" | "burst" | "priority";

function update(index: number, field: Field, value: number): void {
	processes = processes.map((process, position) =>
		position === index ? { ...process, [field]: value } : process,
	);
}

function remove(index: number): void {
	processes = processes.filter((_, position) => position !== index);
}

function add(): void {
	const next = Math.max(0, ...processes.map(({ id }) => processNumber(id))) + 1;
	const arrival = processes.at(-1)?.arrival ?? 0;
	processes = [
		...processes,
		{ id: `P${next}`, arrival, burst: 2, priority: MAX_PRIORITY },
	];
}

const shownMetric = (value: number | undefined): string =>
	value !== undefined ? value.toFixed(2) : "—";
</script>

<section id="compare" class="compare" aria-labelledby="compare-title">
	<Frame class="compare-frame">
		<div class="band hatch" aria-hidden="true"></div>
		<div class="head">
			<p class="eyebrow tone-accent">04 / Compare</p>
			<h2 id="compare-title" class="title">One workload, five answers.</h2>
			<p class="lead">
				Edit the processes once and see every algorithm's averages side by side.
			</p>
		</div>

		<div class="controls">
			<span class="control">
				<span class="eyebrow tone-muted">RR quantum</span>
				<Scrubber
					value={quantum}
					min={0}
					max={20}
					format={formatQuantum}
					label="Round robin time quantum"
					onChange={(value) => (quantum = value)}
				/>
			</span>
			<span class="control">
				<span class="eyebrow tone-muted">Priority preemptive</span>
				<Switch
					checked={priorityPreemptive}
					label="Priority preemptive scheduling"
					onChange={(value) => (priorityPreemptive = value)}
				/>
			</span>
		</div>

		<div class="scroller">
			<table class="table">
				<caption class="visually-hidden">
					Processes
				</caption>
				<colgroup>
					<col class="col-process">
					<col class="col-input">
					<col class="col-input">
					<col class="col-input">
					<col class="col-action">
				</colgroup>
				<thead>
					<tr>
						<th scope="col">Process</th>
						<th scope="col" class="input">Arrival</th>
						<th scope="col" class="input">Burst</th>
						<th scope="col" class="input">Priority</th>
						<th scope="col"><span class="visually-hidden">Remove</span></th>
					</tr>
				</thead>
				<tbody>
					{#each processes as process, index (process.id)}
						<tr style:--swatch={processColor(process.id)}>
							<th scope="row">
								<span class="process">
									<span class="dot" aria-hidden="true"></span>
									{process.id}
								</span>
							</th>
							<td class="input">
								<Scrubber
									value={process.arrival}
									min={0}
									max={MAX_ARRIVAL}
									label="Arrival time for {process.id}"
									onChange={(value) => update(index, "arrival", value)}
								/>
							</td>
							<td class="input">
								<Scrubber
									value={process.burst}
									min={1}
									max={MAX_BURST}
									label="Burst time for {process.id}"
									onChange={(value) => update(index, "burst", value)}
								/>
							</td>
							<td class="input">
								<Scrubber
									value={process.priority ?? 1}
									min={1}
									max={MAX_PRIORITY}
									label="Priority for {process.id}"
									onChange={(value) => update(index, "priority", value)}
								/>
							</td>
							<td class="actions">
								<button
									type="button"
									class="remove"
									aria-label="Remove {process.id}"
									disabled={processes.length === 1}
									onclick={() => remove(index)}
								>
									<X size={14} aria-hidden="true" />
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="footer">
			<button
				type="button"
				class="add"
				onclick={add}
				disabled={processes.length >= MAX_PROCESSES}
			>
				<Plus size={14} aria-hidden="true" />
				Add process
			</button>
			<span class="eyebrow tone-muted"
				>{processes.length} of {MAX_PROCESSES}</span
			>
		</div>

		<div class="timelines">
			<PlaybackControls {playback} />
			{#each rows as row (row.slug)}
				<div class="timeline-row">
					<span class="timeline-label">{row.shortName}</span>
					{#if row.schedule}
						<TimelineChart
							schedule={row.schedule}
							time={playback.time}
							isLive={playback.isPlaying}
						/>
					{:else}
						<span class="error" role="alert">{row.error}</span>
					{/if}
				</div>
			{/each}
		</div>

		<div class="scroller">
			<table class="table results">
				<caption class="visually-hidden">
					Algorithm comparison
				</caption>
				<thead>
					<tr>
						<th scope="col">Algorithm</th>
						<th scope="col" class="numeric">Avg turnaround</th>
						<th scope="col" class="numeric">Avg waiting</th>
						<th scope="col" class="numeric">Avg response</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as row (row.slug)}
						<tr>
							<th scope="row">{row.shortName}</th>
							{#if row.summary}
								<td class="numeric">
									{shownMetric(row.summary.averageTurnaround)}
								</td>
								<td class="numeric strong">
									{shownMetric(row.summary.averageWaiting)}
								</td>
								<td class="numeric">
									{shownMetric(row.summary.averageResponse)}
								</td>
							{:else}
								<td class="error" colspan="3">
									<span role="alert">{row.error}</span>
								</td>
							{/if}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</Frame>
</section>

<style>
.compare {
	border-top: var(--hairline);
}

.band {
	height: var(--band-height);
	border-bottom: var(--hairline);
}

.head {
	display: grid;
	gap: var(--space-4);
	padding: var(--space-16) var(--gutter) var(--space-12);
	border-bottom: var(--hairline);
}

.timelines {
	display: grid;
	gap: var(--space-5);
	padding: var(--space-5) var(--gutter) var(--space-6);
	border-bottom: var(--hairline);
}

.timeline-row {
	display: grid;
	grid-template-columns: 5rem minmax(0, 1fr);
	align-items: center;
	gap: var(--space-4);
}

.timeline-label {
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-text);
}

.title {
	font-size: var(--text-4xl);
	line-height: var(--leading-tight);
}

.lead {
	max-width: 32rem;
	font-size: var(--text-lg);
	color: var(--color-text-muted);
}

.controls {
	display: flex;
	flex-wrap: wrap;
	gap: var(--space-6);
	padding: var(--space-5) var(--gutter);
	border-bottom: var(--hairline);
}

.control {
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
}

.scroller {
	position: relative;
	overflow-x: auto;
}

.table {
	width: 100%;
	table-layout: fixed;
	border-collapse: collapse;
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	font-variant-numeric: tabular-nums;
}

.col-process {
	width: calc(var(--gutter) + 6rem);
}

.col-input {
	width: 7.75rem;
}

.col-action {
	width: calc(var(--gutter) + 2.5rem);
}

th,
td {
	height: 3rem;
	padding: var(--space-2) var(--space-3);
	overflow: hidden;
	text-overflow: ellipsis;
	text-align: end;
	white-space: nowrap;
	font-weight: var(--weight-regular);
	color: var(--color-text-muted);
}

thead th {
	padding-block: var(--space-3);
	font-size: var(--text-eyebrow);
	font-weight: var(--weight-medium);
	letter-spacing: var(--tracking-eyebrow);
	text-transform: uppercase;
	color: var(--color-text-faint);
}

tbody tr {
	border-top: var(--hairline);
}

.input {
	text-align: start;
}

.numeric {
	text-align: end;
}

.strong {
	color: var(--color-text);
}

.process {
	display: flex;
	align-items: center;
	gap: var(--space-3);
	font-weight: var(--weight-medium);
	color: var(--color-text);
}

.dot {
	width: 0.5rem;
	height: 0.5rem;
	border-radius: 50%;
	background: var(--swatch);
}

.remove {
	display: inline-grid;
	place-items: center;
	width: 1.75rem;
	height: 1.75rem;
	border-radius: var(--radius);
	color: var(--color-text-faint);
	transition:
		background-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.remove:disabled {
	visibility: hidden;
}

.error {
	text-align: start;
	color: var(--color-danger);
}

.footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--space-4);
	padding: var(--space-3) var(--gutter);
	border-top: var(--hairline);
	border-bottom: var(--hairline);
}

.add {
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
	min-height: var(--control-height-sm);
	padding-inline: var(--space-3);
	border: 1px dashed var(--color-line-strong);
	border-radius: var(--radius);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-text-muted);
	transition:
		border-color var(--duration-fast) var(--ease-out),
		background-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.add:disabled {
	opacity: 0.4;
}

@media (hover: hover) {
	.remove:not(:disabled):hover {
		color: var(--color-text);
		background: var(--color-tint-strong);
	}

	.add:not(:disabled):hover {
		border-color: var(--color-accent);
		color: var(--color-text);
		background: var(--color-accent-wash);
	}
}

.table th:first-child {
	padding-inline-start: var(--gutter);
	text-align: start;
}

.table :is(th, td):last-child {
	padding-inline-end: var(--gutter);
}

.results {
	table-layout: auto;
}
</style>
