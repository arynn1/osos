<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import Download from "@lucide/svelte/icons/download";
import X from "@lucide/svelte/icons/x";
import { untrack } from "svelte";
import {
	ALGORITHMS,
	findAlgorithm,
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import Intro from "#lib/components/algorithm/Intro.svelte";
import { downloadCsv } from "#lib/components/algorithm/shared/csv.ts";
import { exportFilename } from "#lib/components/algorithm/shared/export-filename.ts";
import { ganttCsv } from "#lib/components/algorithm/shared/gantt-csv.ts";
import PlaybackControls from "#lib/components/algorithm/shared/PlaybackControls.svelte";
import { Playback } from "#lib/components/algorithm/shared/playback.svelte.ts";
import { printGantt } from "#lib/components/algorithm/shared/print-gantt.ts";
import {
	processDetailsCsv,
	processDetailsFilename,
} from "#lib/components/algorithm/shared/process-details-csv.ts";
import ScenarioPicker from "#lib/components/algorithm/shared/ScenarioPicker.svelte";
import Scrubber from "#lib/components/algorithm/shared/Scrubber.svelte";
import Switch from "#lib/components/algorithm/shared/Switch.svelte";
import { playCues } from "#lib/components/algorithm/shared/sound.svelte.ts";
import WorkloadTable from "#lib/components/algorithm/shared/WorkloadTable.svelte";
import CopyImageButton from "#lib/components/gantt/CopyImageButton.svelte";
import { type GanttImage, ganttDetails } from "#lib/components/gantt/image.ts";
import TimelineChart from "#lib/components/gantt/TimelineChart.svelte";
import Button from "#lib/components/ui/Button.svelte";
import Frame from "#lib/components/ui/Frame.svelte";
import HatchBand from "#lib/components/ui/HatchBand.svelte";
import {
	COMPARED_METRICS,
	compareAlgorithms,
	winners,
} from "#lib/scheduling/shared/compare.ts";
import { snapshotAt } from "#lib/scheduling/shared/snapshot.ts";
import type { Process, Schedule } from "#lib/scheduling/shared/types.ts";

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
let selected = $state(new Set<string>());

const formatQuantum = (value: number): string =>
	value === 0 ? "∞" : String(value);

function toggleSelected(slug: string): void {
	const next = new Set(selected);
	if (next.has(slug)) next.delete(slug);
	else next.add(slug);
	selected = next;
}

function selectAll(): void {
	selected = new Set(ALGORITHMS.map((algorithm) => algorithm.slug));
}

function clearSelected(): void {
	selected = new Set();
}

const rows = $derived(
	compareAlgorithms(processes, { quantum, priorityPreemptive }, selected),
);

const comparisonAverages = $derived(
	rows.flatMap(({ shortName, summary }) =>
		summary
			? [
					{
						algorithm: shortName,
						turnaround: summary.averageTurnaround,
						waiting: summary.averageWaiting,
						response: summary.averageResponse,
					},
				]
			: [],
	),
);

const best = $derived(winners(rows));

const playback = new Playback();

const makespan = $derived(
	Math.max(0, ...rows.map((row) => row.schedule?.segments.at(-1)?.end ?? 0)),
);

$effect(() => {
	const end = makespan;
	untrack(() => playback.load(end));
});

$effect(() => () => playback.destroy());

function loadScenario(next: Process[]): void {
	processes = next;
	playback.seek(0);
}

/* Sound follows the first selected algorithm. */
const leadRow = $derived(rows.find((row) => row.schedule));
const leadSnapshot = $derived(
	leadRow?.schedule
		? snapshotAt(leadRow.schedule, playback.tick, leadRow.compareReady)
		: null,
);

playCues(() => leadSnapshot);

const shownMetric = (value: number | undefined): string =>
	value !== undefined ? value.toFixed(2) : "—";

function exportQuantum(slug: string): number | undefined {
	if (slug === "round-robin") return quantum;
	return undefined;
}

function ganttImage(slug: string, schedule: Schedule): GanttImage {
	const entry = findAlgorithm(slug);
	return {
		schedule,
		time: playback.tick,
		title: entry?.name ?? slug,
		details: ganttDetails({
			quantum: exportQuantum(slug),
			preemptive: slug === "priority" ? priorityPreemptive : undefined,
		}),
	};
}

let printingSlug = $state<string | null>(null);

async function exportGanttPdf(slug: string): Promise<void> {
	await printGantt(
		exportFilename(slug, "gantt", "pdf", new Date(), exportQuantum(slug)),
		(isPrinting) => {
			printingSlug = isPrinting ? slug : null;
		},
	);
}

function exportGanttCsv(slug: string, schedule: Schedule): void {
	downloadCsv(
		exportFilename(slug, "gantt", "csv", new Date(), exportQuantum(slug)),
		ganttCsv(schedule, playback.tick),
	);
}

function exportProcessesCsv(): void {
	const exportedAt = new Date();
	downloadCsv(
		processDetailsFilename(
			processes,
			rows.map(({ shortName }) => shortName),
			exportedAt,
		),
		processDetailsCsv(processes, selected.has("priority"), comparisonAverages),
	);
}
</script>

<Intro
	eyebrow="Compare"
	name="One workload, five answers."
	tagline="Pick the algorithms to compare, edit the processes once, and see their averages side by side."
/>

<HatchBand />

<section class="compare" aria-label="Compare">
	<Frame class="compare-frame">
		<fieldset class="picker">
			<legend class="visually-hidden">Algorithms to compare</legend>
			<div class="picker-row">
				<ul class="chips">
					{#each ALGORITHMS as algorithm (algorithm.slug)}
						{@const isSelected = selected.has(algorithm.slug)}
						<li>
							<button
								type="button"
								class="chip"
								aria-pressed={isSelected}
								onclick={() => toggleSelected(algorithm.slug)}
							>
								{algorithm.shortName}
								{#if isSelected}
									<X size={12} aria-hidden="true" />
								{/if}
							</button>
						</li>
					{/each}
				</ul>
				<div class="picker-actions">
					<button
						type="button"
						class="link"
						onclick={selectAll}
						disabled={selected.size === ALGORITHMS.length}
					>
						Select all
					</button>
					<button
						type="button"
						class="link"
						onclick={clearSelected}
						disabled={selected.size === 0}
					>
						Clear
					</button>
				</div>
			</div>

			{#if selected.has("round-robin") || selected.has("priority")}
				<div class="picker-row options">
					{#if selected.has("round-robin")}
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
					{/if}
					{#if selected.has("priority")}
						<span class="control">
							<span class="eyebrow tone-muted">Priority preemptive</span>
							<Switch
								checked={priorityPreemptive}
								label="Priority preemptive scheduling"
								onChange={(value) => (priorityPreemptive = value)}
							/>
						</span>
					{/if}
				</div>
			{/if}

			<p class="picker-hint">
				Comparing {selected.size} of {ALGORITHMS.length} algorithms.
			</p>
		</fieldset>

		{#if rows.length === 0}
			<p class="empty">Pick at least one algorithm above to compare.</p>
		{:else}
			<div class="timelines">
				{#each rows as row (row.slug)}
					<div class="timeline-row">
						<span class="timeline-label">{row.shortName}</span>
						{#if row.schedule}
							{@const schedule = row.schedule}
							<div class="timeline-chart">
								<div class="timeline-export">
									<CopyImageButton
										image={() => ganttImage(row.slug, schedule)}
										filename={() =>
											exportFilename(
												row.slug,
												"gantt",
												"png",
												new Date(),
												exportQuantum(row.slug),
											)}
									/>
									<Button
										variant="outline"
										size="sm"
										onclick={() => exportGanttCsv(row.slug, schedule)}
									>
										<Download size={14} aria-hidden="true" />
										Export CSV
									</Button>
									<Button
										variant="outline"
										size="sm"
										onclick={() => exportGanttPdf(row.slug)}
									>
										<Download size={14} aria-hidden="true" />
										Export PDF
									</Button>
								</div>
								<TimelineChart
									schedule={row.schedule}
									time={printingSlug === row.slug
										? playback.tick
										: playback.time}
									isLive={playback.isPlaying}
									isPrinting={printingSlug === row.slug}
								/>
							</div>
						{:else}
							<span class="error" role="alert">{row.error}</span>
						{/if}
					</div>
				{/each}
			</div>

			<div class="playback-row">
				<PlaybackControls {playback} />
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
									{#each COMPARED_METRICS as metric (metric)}
										{@const isBest = best[metric].has(row.slug)}
										<td
											class="numeric"
											class:strong={metric === "averageWaiting"}
											data-best={isBest || undefined}
										>
											{#if isBest}
												<span class="best">
													<Check
														size={12}
														strokeWidth={2.5}
														aria-hidden="true"
													/>
													<span class="visually-hidden">Lowest:</span>
													{shownMetric(row.summary[metric])}
												</span>
											{:else}
												{shownMetric(row.summary[metric])}
											{/if}
										</td>
									{/each}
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
		{/if}

		<section class="workload" aria-labelledby="workload-title">
			<header class="heading">
				<h2 id="workload-title" class="title">Processes</h2>
				<p class="hint">
					Edit arrival{selected.has("priority")
						? ", burst and priority"
						: " and burst"}. Every selected algorithm's averages update as you
					go.
				</p>
				<div class="scenario">
					<ScenarioPicker {processes} showPriority onLoad={loadScenario} />
				</div>
			</header>
			<WorkloadTable
				{processes}
				showPriority={selected.has("priority")}
				showOutcome={false}
				time={0}
				canExport={processes.length > 0 && rows.length > 0}
				onChange={(next) => (processes = next)}
				onExport={exportProcessesCsv}
			/>
		</section>
	</Frame>
</section>

<style>
.picker {
	display: grid;
	gap: var(--space-4);
	margin: 0;
	padding: var(--space-5) var(--gutter);
	border: 0;
	border-bottom: var(--hairline);
	min-inline-size: 0;
}

.picker-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--space-4);
}

.picker-row.options {
	justify-content: flex-start;
	gap: var(--space-6);
	padding-top: var(--space-4);
	border-top: var(--hairline);
}

.picker-hint {
	font-size: var(--text-sm);
	color: var(--color-text-faint);
}

.chips {
	display: flex;
	flex-wrap: wrap;
	gap: var(--space-2);
}

.chip {
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
	min-height: var(--control-height-sm);
	padding-inline: var(--space-3);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-text-muted);
	transition:
		border-color var(--duration-fast) var(--ease-out),
		background-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.chip[aria-pressed="true"] {
	border-color: var(--color-accent);
	color: var(--color-accent);
}

@media (hover: hover) {
	.chip:not([aria-pressed="true"]):hover {
		border-color: var(--color-accent);
		color: var(--color-text);
		background: var(--color-accent-wash);
	}
}

.picker-actions {
	display: flex;
	gap: var(--space-4);
}

.link {
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-text-muted);
	text-decoration: underline;
	text-underline-offset: 2px;
	transition: color var(--duration-fast) var(--ease-out);
}

.link:disabled {
	opacity: 0.4;
	text-decoration: none;
}

@media (hover: hover) {
	.link:not(:disabled):hover {
		color: var(--color-text);
	}
}

.empty {
	padding: var(--space-10) var(--gutter);
	text-align: center;
	color: var(--color-text-faint);
}

.timelines {
	display: grid;
	gap: var(--space-5);
	padding: var(--space-5) var(--gutter) var(--space-6);
}

.timeline-row {
	display: grid;
	grid-template-columns: 5rem minmax(0, 1fr);
	align-items: center;
	gap: var(--space-4);
}

.timeline-chart {
	min-inline-size: 0;
}

.timeline-export {
	display: flex;
	justify-content: flex-end;
	gap: var(--space-2);
	padding-block-end: var(--space-3);
}

.timeline-label {
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	font-weight: var(--weight-medium);
	color: var(--color-text);
}

.playback-row {
	border-top: var(--hairline);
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

.numeric {
	text-align: end;
}

.strong {
	color: var(--color-text);
}

.error {
	text-align: start;
	color: var(--color-danger);
}

.workload {
	border-top: var(--hairline);
}

.heading {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	grid-template-areas: "title scenario";
	align-items: center;
	gap: var(--space-2) var(--space-3);
	padding: var(--space-5) var(--gutter);
	border-bottom: var(--hairline);
}

.heading .title {
	grid-area: title;
	font-size: var(--text-base);
}

.hint {
	display: none;
	grid-area: hint;
	font-size: var(--text-sm);
	color: var(--color-text-faint);
}

.scenario {
	grid-area: scenario;
}

@media (min-width: 768px) {
	.heading {
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: "title hint scenario";
		align-items: baseline;
		gap: var(--space-2) var(--space-3);
	}

	.hint {
		display: block;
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

.best {
	display: inline-flex;
	align-items: center;
	gap: var(--space-1);
	font-weight: var(--weight-semibold);
	color: var(--color-text);
}

.best :global(svg) {
	color: var(--color-accent);
}
</style>
