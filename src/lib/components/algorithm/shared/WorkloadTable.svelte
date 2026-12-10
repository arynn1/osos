<script lang="ts">
import Activity from "@lucide/svelte/icons/activity";
import ArrowUpDown from "@lucide/svelte/icons/arrow-up-down";
import Check from "@lucide/svelte/icons/check";
import Clock from "@lucide/svelte/icons/clock";
import Cpu from "@lucide/svelte/icons/cpu";
import Download from "@lucide/svelte/icons/download";
import FlagTriangleRight from "@lucide/svelte/icons/flag-triangle-right";
import Hourglass from "@lucide/svelte/icons/hourglass";
import LogIn from "@lucide/svelte/icons/log-in";
import Play from "@lucide/svelte/icons/play";
import Plus from "@lucide/svelte/icons/plus";
import Repeat from "@lucide/svelte/icons/repeat";
import Timer from "@lucide/svelte/icons/timer";
import X from "@lucide/svelte/icons/x";
import Zap from "@lucide/svelte/icons/zap";
import {
	MAX_ARRIVAL,
	MAX_BURST,
	MAX_PRIORITY,
	MAX_PROCESSES,
} from "#lib/algorithms/limits.ts";
import { randomProcess } from "#lib/algorithms/random.ts";
import { processColor, processNumber } from "#lib/algorithms/timeline.ts";
import Button from "#lib/components/ui/Button.svelte";
import { averageResults } from "#lib/scheduling/shared/metrics.ts";
import type { ProcessStatus } from "#lib/scheduling/shared/snapshot.ts";
import type { Process, ProcessResult } from "#lib/scheduling/shared/types.ts";
import Formula from "./Formula.svelte";
import {
	type ProcessDetailsAverage,
	processDetailsCsv,
	processDetailsFilename,
} from "./process-details-csv.ts";
import { resultsCsv, resultsFilename } from "./results-csv.ts";
import Scrubber from "./Scrubber.svelte";

interface Props {
	algorithm: string;
	processes: readonly Process[];
	quantum?: number;
	selectedAlgorithms?: readonly string[];
	comparisonAverages?: readonly ProcessDetailsAverage[];
	results?: readonly ProcessResult[];
	statuses?: ReadonlyMap<string, ProcessStatus>;
	time: number;
	maxProcesses?: number;
	showPriority?: boolean;
	showOutcome?: boolean;
	onChange: (next: Process[]) => void;
}

let {
	algorithm,
	processes,
	quantum,
	selectedAlgorithms = [],
	comparisonAverages = [],
	results = [],
	statuses,
	time,
	maxProcesses = MAX_PROCESSES,
	showPriority = false,
	showOutcome = true,
	onChange,
}: Props = $props();

const STATUS_LABELS: Record<ProcessStatus, string> = {
	pending: "Not arrived",
	ready: "Waiting",
	running: "Running",
	done: "Done",
};

const STATUS_ICONS: Record<ProcessStatus, typeof Clock> = {
	pending: Clock,
	ready: Hourglass,
	running: Play,
	done: Check,
};

type Field = "arrival" | "burst" | "priority";

const resultsById = $derived(
	new Map(results.map((result) => [result.id, result])),
);

const hasResults = $derived(results.length > 0);
const exportDisabled = $derived(
	showOutcome
		? !hasResults
		: processes.length === 0 || selectedAlgorithms.length === 0,
);
const allFinished = $derived(
	hasResults && results.every((result) => result.completion <= time),
);

const averages = $derived(allFinished ? averageResults(results) : null);

const shown = (value: number | undefined, isKnown: boolean): string =>
	value !== undefined && isKnown ? String(value) : "—";

const shownAverage = (value: number | undefined): string =>
	value !== undefined ? value.toFixed(2) : "—";

function update(index: number, field: Field, value: number): void {
	onChange(
		processes.map((process, position) =>
			position === index ? { ...process, [field]: value } : process,
		),
	);
}

function remove(index: number): void {
	onChange(processes.filter((_, position) => position !== index));
}

function add(): void {
	const next = Math.max(0, ...processes.map(({ id }) => processNumber(id))) + 1;
	onChange([...processes, randomProcess(`P${next}`, showPriority)]);
}

function exportCsv(): void {
	const exportedAt = new Date();
	const csv = showOutcome
		? resultsCsv(processes, results, showPriority, time, statuses)
		: processDetailsCsv(processes, showPriority, comparisonAverages);
	const url = URL.createObjectURL(
		new Blob([csv], { type: "text/csv;charset=utf-8" }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = showOutcome
		? resultsFilename(algorithm, exportedAt, quantum)
		: processDetailsFilename(processes, selectedAlgorithms, exportedAt);
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}
</script>

{#snippet heading(Icon: typeof Clock, label: string, formula?: string)}
	<span class="heading">
		<Icon size={12} strokeWidth={2} aria-hidden="true" />
		{label}
		{#if formula}
			<Formula term={label} {formula} />
		{/if}
	</span>
{/snippet}

<div class="scroller">
	<table
		class="table"
		data-priority={showPriority || undefined}
		data-outcome={showOutcome || undefined}
	>
		<caption class="visually-hidden">
			Processes
		</caption>
		<colgroup>
			<col class="col-process">
			<col class="col-input">
			<col class="col-input">
			{#if showPriority}
				<col class="col-input">
			{/if}
			{#if showOutcome}
				<col class="col-status">
				<col class="col-output" span="2">
				<col class="col-metric" span="3">
			{/if}
			<col class="col-action">
		</colgroup>
		<thead>
			<tr>
				<th scope="col">{@render heading(Cpu, "Process")}</th>
				<th scope="col" class="input">{@render heading(LogIn, "Arrival")}</th>
				<th scope="col" class="input">{@render heading(Timer, "Burst")}</th>
				{#if showPriority}
					<th scope="col" class="input">
						{@render heading(ArrowUpDown, "Priority")}
					</th>
				{/if}
				{#if showOutcome}
					<th scope="col">{@render heading(Activity, "Status")}</th>
					<th scope="col" class="output">{@render heading(Play, "Start")}</th>
					<th scope="col">
						{@render heading(FlagTriangleRight, "Completion")}
					</th>
					<th scope="col" class="explained">
						{@render heading(Repeat, "Turnaround", "Completion − Arrival")}
					</th>
					<th scope="col" class="explained">
						{@render heading(Hourglass, "Waiting", "Turnaround − Burst")}
					</th>
					<th scope="col" class="explained">
						{@render heading(Zap, "Response", "Start − Arrival")}
					</th>
				{/if}
				<th scope="col"><span class="visually-hidden">Remove</span></th>
			</tr>
		</thead>
		<tbody>
			{#each processes as process, index (process.id)}
				{@const result = resultsById.get(process.id)}
				{@const status = statuses?.get(process.id)}
				{@const started = result !== undefined && result.start <= time}
				{@const finished = result !== undefined && result.completion <= time}
				<tr data-status={status} style:--swatch={processColor(process.id)}>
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
					{#if showPriority}
						<td class="input">
							<Scrubber
								value={process.priority ?? 1}
								min={1}
								max={MAX_PRIORITY}
								label="Priority for {process.id}"
								onChange={(value) => update(index, "priority", value)}
							/>
						</td>
					{/if}
					{#if showOutcome}
						<td>
							{#if status}
								{@const Icon = STATUS_ICONS[status]}
								<span class="badge" data-status={status}>
									<Icon size={12} strokeWidth={2} aria-hidden="true" />
									{STATUS_LABELS[status]}
								</span>
							{:else}
								—
							{/if}
						</td>
						<td class="numeric output">{shown(result?.start, started)}</td>
						<td class="numeric">{shown(result?.completion, finished)}</td>
						<td class="numeric">{shown(result?.turnaround, finished)}</td>
						<td class="numeric strong">{shown(result?.waiting, started)}</td>
						<td class="numeric">{shown(result?.response, started)}</td>
					{/if}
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
		{#if showOutcome}
			<tfoot>
				<tr class="summary">
					<td class="label">Average</td>
					<td class="input"></td>
					<td class="input"></td>
					{#if showPriority}
						<td class="input"></td>
					{/if}
					<td></td>
					<td class="numeric output">—</td>
					<td class="numeric">—</td>
					<td class="numeric">{shownAverage(averages?.turnaround)}</td>
					<td class="numeric strong">{shownAverage(averages?.waiting)}</td>
					<td class="numeric">{shownAverage(averages?.response)}</td>
					<td></td>
				</tr>
			</tfoot>
		{/if}
	</table>
</div>

<div class="footer">
	<button
		type="button"
		class="add"
		onclick={add}
		disabled={processes.length >= maxProcesses}
	>
		<Plus size={14} aria-hidden="true" />
		Add process
	</button>
	<div class="footer-actions">
		<span class="eyebrow tone-muted">{processes.length} of {maxProcesses}</span>
		<Button
			variant="outline"
			size="sm"
			disabled={exportDisabled}
			onclick={exportCsv}
		>
			<Download size={14} aria-hidden="true" />
			Export CSV
		</Button>
	</div>
</div>

<style>
.scroller {
	position: relative;
	overflow-x: auto;
}

.table {
	width: 100%;
	min-width: calc(2 * var(--gutter) + 71rem);
	table-layout: fixed;
	border-collapse: collapse;
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	font-variant-numeric: tabular-nums;
}

.table[data-priority] {
	min-width: calc(2 * var(--gutter) + 78.25rem);
}

.table:not([data-outcome]) {
	min-width: calc(2 * var(--gutter) + 22.25rem);
}

.table:not([data-outcome])[data-priority] {
	min-width: calc(2 * var(--gutter) + 29.5rem);
}

.col-process {
	width: calc(var(--gutter) + 5.25rem);
}

.col-input {
	width: 7.25rem;
}

.col-status {
	width: 9rem;
}

.col-output {
	width: 7.5rem;
}

.col-metric {
	width: 8.25rem;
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
	transition: background-color var(--duration-normal) var(--ease-out);
}

tbody tr[data-status="running"] {
	background: var(--color-accent-wash);
}

tfoot tr {
	border-top: var(--hairline);
}

tfoot .label {
	position: sticky;
	left: 0;
	z-index: 1;
	padding-inline-start: var(--gutter);
	text-align: start;
	font-weight: var(--weight-medium);
	color: var(--color-text);
	background: var(--color-bg);
	box-shadow: inset -1px 0 0 var(--color-line);
}

.explained {
	cursor: help;
}

.heading {
	display: inline-flex;
	align-items: center;
	gap: var(--space-1);
}

.input {
	padding-inline: var(--space-2);
	text-align: start;
}

.output {
	border-left: 1px dashed var(--color-line);
}

.badge {
	display: inline-flex;
	align-items: center;
	gap: var(--space-1);
	padding: 0.125rem var(--space-2);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	font-size: var(--text-eyebrow);
	font-weight: var(--weight-medium);
	line-height: 1.4;
	letter-spacing: var(--tracking-eyebrow);
	text-transform: uppercase;
	color: var(--color-text-muted);
	transition:
		border-color var(--duration-fast) var(--ease-out),
		background-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.badge[data-status="pending"] {
	border-style: dashed;
	border-color: var(--color-line);
	color: var(--color-text-faint);
}

.badge[data-status="running"] {
	border-color: var(--color-accent);
	color: var(--color-accent);
	background: var(--color-accent-wash);
}

.badge[data-status="done"] {
	border-color: transparent;
	color: var(--color-text-muted);
	background: var(--color-tint-strong);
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

tr[data-status="pending"] .process {
	color: var(--color-text-faint);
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

.footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--space-4);
	padding: var(--space-3) var(--gutter);
	border-top: var(--hairline);
}

.footer-actions {
	display: flex;
	align-items: center;
	gap: var(--space-3);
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
	position: sticky;
	left: 0;
	z-index: 1;
	padding-inline-start: var(--gutter);
	text-align: start;
	background: var(--color-bg);
	box-shadow: inset -1px 0 0 var(--color-line);
}

.table tr[data-status="running"] > th:first-child {
	background: linear-gradient(
			var(--color-accent-wash),
			var(--color-accent-wash)
		)
		var(--color-bg);
	box-shadow:
		inset 2px 0 0 var(--color-accent),
		inset -1px 0 0 var(--color-line);
}

.table :is(th, td):last-child {
	padding-inline-end: var(--gutter);
}
</style>
