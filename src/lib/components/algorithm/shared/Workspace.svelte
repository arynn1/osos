<script lang="ts">
import Download from "@lucide/svelte/icons/download";
import type { Snippet } from "svelte";
import { untrack } from "svelte";
import { type AlgorithmSlug, findAlgorithm } from "#lib/algorithms/registry.ts";
import CopyImageButton from "#lib/components/gantt/CopyImageButton.svelte";
import { type GanttImage, ganttDetails } from "#lib/components/gantt/image.ts";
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
import { downloadCsv } from "./csv.ts";
import { exportFilename } from "./export-filename.ts";
import { ganttCsv } from "./gantt-csv.ts";
import PlaybackControls from "./PlaybackControls.svelte";
import { Playback } from "./playback.svelte.ts";
import { printGantt } from "./print-gantt.ts";
import { resultsCsv } from "./results-csv.ts";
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

let isPrinting = $state(false);

async function exportGanttPdf(): Promise<void> {
	await printGantt(
		exportFilename(algorithm, "gantt", "pdf", new Date(), quantum),
		(next) => {
			isPrinting = next;
		},
	);
}

function exportGanttCsv(): void {
	const currentSchedule = outcome.schedule;
	if (!currentSchedule)
		throw new Error("Cannot export the Gantt chart without a schedule.");

	downloadCsv(
		exportFilename(algorithm, "gantt", "csv", new Date(), quantum),
		ganttCsv(currentSchedule, playback.tick),
	);
}

function exportResultsCsv(): void {
	const currentSchedule = outcome.schedule;
	if (!currentSchedule) return;

	downloadCsv(
		exportFilename(algorithm, "results", "csv", new Date(), quantum),
		resultsCsv(
			processes,
			currentSchedule.results,
			showPriority,
			playback.tick,
			snapshot?.statuses,
		),
	);
}

const isPriority = $derived(algorithm.startsWith("priority-"));
const entry = $derived(findAlgorithm(isPriority ? "priority" : algorithm));

function ganttImage(schedule: Schedule): GanttImage {
	return {
		schedule,
		time: playback.tick,
		title: entry?.name ?? algorithm,
		details: ganttDetails({
			quantum,
			preemptive: isPriority
				? !algorithm.endsWith("non-preemptive")
				: undefined,
		}),
	};
}
</script>

<div class="simulator">
	<Frame class="workspace">
		<section class="view" aria-label="Simulation">
			{#if outcome.schedule && snapshot}
				{@const schedule = outcome.schedule}
				<p class="visually-hidden" aria-live="polite">{story}</p>
				<Stage schedule={outcome.schedule} {snapshot} time={playback.time} />
				<div class="timeline">
					<div class="timeline-export">
						<CopyImageButton
							image={() => ganttImage(schedule)}
							filename={() =>
								exportFilename(algorithm, "gantt", "png", new Date(), quantum)}
						/>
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
						time={isPrinting ? playback.tick : playback.time}
						isLive={playback.isPlaying}
						{isPrinting}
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
				{processes}
				results={outcome.schedule?.results}
				statuses={snapshot?.statuses}
				time={playback.tick}
				{showPriority}
				canExport={outcome.schedule !== null}
				onChange={onProcessesChange}
				onExport={exportResultsCsv}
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
</style>
