<script lang="ts">
import Download from "@lucide/svelte/icons/download";
import type { Snippet } from "svelte";
import { tick, untrack } from "svelte";
import type { AlgorithmSlug } from "#lib/algorithms/registry.ts";
import TimelineChart from "#lib/components/gantt/TimelineChart.svelte";
import Button from "#lib/components/ui/Button.svelte";
import Frame from "#lib/components/ui/Frame.svelte";
import { narrate } from "#lib/scheduling/shared/narrate.ts";
import { snapshotAt } from "#lib/scheduling/shared/snapshot.ts";
import type {
	Process,
	ReadyComparatorFactory,
	Schedule,
} from "#lib/scheduling/shared/types.ts";
import { ganttCsv, ganttCsvFilename } from "./gantt-csv.ts";
import { ganttFilename } from "./gantt-export.ts";
import PlaybackControls from "./PlaybackControls.svelte";
import { Playback } from "./playback.svelte.ts";
import ScenarioPicker from "./ScenarioPicker.svelte";
import Stage from "./Stage.svelte";
import { playCues } from "./sound.svelte.ts";
import WorkloadTable from "./WorkloadTable.svelte";

interface Props {
	algorithm: AlgorithmSlug | `priority-${"preemptive" | "non-preemptive"}`;
	processes: Process[];
	schedule: () => Schedule;
	hint: string;
	quantum?: number;
	compareReady?: ReadyComparatorFactory;
	showPriority?: boolean;
	control?: Snippet;
	onProcessesChange: (next: Process[]) => void;
}

let {
	algorithm,
	processes,
	schedule,
	hint,
	quantum,
	compareReady,
	showPriority = false,
	control,
	onProcessesChange,
}: Props = $props();

type Outcome =
	| { schedule: Schedule; error: null }
	| { schedule: null; error: string };

const playback = new Playback();

const outcome = $derived.by((): Outcome => {
	try {
		return { schedule: schedule(), error: null };
	} catch (failure) {
		if (failure instanceof RangeError)
			return { schedule: null, error: failure.message };
		throw failure;
	}
});

const makespan = $derived(outcome.schedule?.segments.at(-1)?.end ?? 0);
const snapshot = $derived(
	outcome.schedule
		? snapshotAt(outcome.schedule, playback.tick, compareReady)
		: null,
);
const story = $derived(
	outcome.schedule ? narrate(outcome.schedule, playback.tick) : "",
);

$effect(() => {
	const end = makespan;
	untrack(() => playback.load(end));
});

$effect(() => () => playback.destroy());

function loadScenario(next: Process[]): void {
	onProcessesChange(next);
	playback.seek(0);
}

playCues(() => snapshot);

async function exportGanttPdf(): Promise<void> {
	playback.seek(Math.round(playback.time));
	await tick();

	const previousTitle = document.title;
	const cleanup = (): void => {
		document.title = previousTitle;
		delete document.body.dataset.ganttExport;
		window.removeEventListener("afterprint", cleanup);
	};

	document.title = ganttFilename(algorithm, new Date(), quantum).replace(
		/\.pdf$/,
		"",
	);
	document.body.dataset.ganttExport = "true";
	window.addEventListener("afterprint", cleanup, { once: true });

	try {
		window.print();
	} catch (error) {
		cleanup();
		throw error;
	}
}

function exportGanttCsv(): void {
	const currentSchedule = outcome.schedule;
	if (!currentSchedule)
		throw new Error("Cannot export the Gantt chart without a schedule.");

	playback.seek(Math.round(playback.time));
	const url = URL.createObjectURL(
		new Blob([ganttCsv(currentSchedule, playback.time)], {
			type: "text/csv;charset=utf-8",
		}),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = ganttCsvFilename(algorithm, new Date(), quantum);
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}
</script>

<div class="simulator">
	<Frame class="workspace">
		<section class="view" aria-label="Simulation">
			{#if outcome.schedule && snapshot}
				<p class="visually-hidden" aria-live="polite">{story}</p>
				<Stage schedule={outcome.schedule} {snapshot} time={playback.time} />
				<div class="timeline">
					<div class="timeline-export">
						<Button variant="outline" size="sm" onclick={exportGanttCsv}>
							<Download size={14} aria-hidden="true" />
							Export CSV
						</Button>
						<Button variant="outline" size="sm" onclick={exportGanttPdf}>
							<Download size={14} aria-hidden="true" />
							Export PDF
						</Button>
					</div>
					<TimelineChart
						schedule={outcome.schedule}
						time={playback.time}
						isLive={playback.isPlaying}
						exportTarget
					/>
				</div>
				<PlaybackControls {playback} />
			{:else}
				<p class="error" role="alert">{outcome.error}</p>
			{/if}
		</section>

		<section class="workload" aria-labelledby="workload-title">
			<header class="heading" data-solo={!control || undefined}>
				<h2 id="workload-title" class="title">Processes</h2>
				<p class="hint">{hint}</p>
				<div class="scenario">
					<ScenarioPicker {processes} {showPriority} onLoad={loadScenario} />
				</div>
				{#if control}
					<div class="control">{@render control()}</div>
				{/if}
			</header>
			<WorkloadTable
				{algorithm}
				{processes}
				{quantum}
				results={outcome.schedule?.results}
				statuses={snapshot?.statuses}
				time={playback.tick}
				{showPriority}
				onChange={onProcessesChange}
			/>
		</section>
	</Frame>
</div>

<style>
.view,
.workload {
	display: grid;
	grid-template-columns: minmax(0, 1fr);
}

.timeline {
	padding: var(--space-6) var(--gutter) var(--space-4);
	border-bottom: var(--hairline);
}

.timeline-export {
	display: flex;
	gap: var(--space-2);
	justify-content: flex-end;
	padding-block-end: var(--space-3);
}

.workload {
	border-top: var(--hairline);
}

.heading {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	grid-template-areas:
		"title control"
		"scenario scenario";
	align-items: center;
	gap: var(--space-2) var(--space-3);
	padding: var(--space-5) var(--gutter);
	border-bottom: var(--hairline);
}

.title {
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
	--select-inline-size: 100%;
	padding-top: var(--space-3);
}

.heading[data-solo] {
	grid-template-areas: "title scenario";
}

.heading[data-solo] .scenario {
	--select-inline-size: 9rem;
	padding-top: 0;
}

.control {
	grid-area: control;
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
}

@media (min-width: 768px) {
	.heading {
		grid-template-columns: auto minmax(0, 1fr) auto auto;
		grid-template-areas: "title hint scenario control";
		align-items: baseline;
	}

	.heading[data-solo] {
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: "title hint scenario";
	}

	.hint {
		display: block;
	}

	.scenario {
		--select-inline-size: 9rem;
		padding-top: 0;
	}
}

.error {
	padding: var(--space-10) var(--gutter);
	color: var(--color-danger);
}

@media print {
	:global(body[data-gantt-export] *) {
		visibility: hidden;
	}

	:global(body[data-gantt-export] [data-gantt-chart]),
	:global(body[data-gantt-export] [data-gantt-chart] *) {
		visibility: visible;
	}

	:global(body[data-gantt-export] [data-gantt-chart]) {
		position: fixed;
		inset: 15mm 15mm auto;
		width: auto;
		height: auto;
		margin: 0;
		align-content: start;
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;
	}
}
</style>
