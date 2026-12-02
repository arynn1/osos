<script lang="ts">
import { untrack } from "svelte";
import {
	ROUND_ROBIN_QUANTUM,
	SAMPLE_WORKLOAD,
} from "#lib/algorithms/registry.ts";
import PlaybackControls from "#lib/components/algorithm/shared/PlaybackControls.svelte";
import { Playback } from "#lib/components/algorithm/shared/playback.svelte.ts";
import Scrubber from "#lib/components/algorithm/shared/Scrubber.svelte";
import Stage from "#lib/components/algorithm/shared/Stage.svelte";
import { playCues } from "#lib/components/algorithm/shared/sound.svelte.ts";
import WorkloadTable from "#lib/components/algorithm/shared/WorkloadTable.svelte";
import TimelineChart from "#lib/components/gantt/TimelineChart.svelte";
import Frame from "#lib/components/ui/Frame.svelte";
import { roundRobin } from "#lib/scheduling/round-robin/scheduler.ts";
import { narrate } from "#lib/scheduling/shared/narrate.ts";
import { snapshotAt } from "#lib/scheduling/shared/snapshot.ts";
import type { Process, Schedule } from "#lib/scheduling/shared/types.ts";

type Outcome =
	| { schedule: Schedule; error: null }
	| { schedule: null; error: string };

let processes = $state<Process[]>(
	SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({ id, arrival, burst })),
);
let quantum = $state(ROUND_ROBIN_QUANTUM);

const playback = new Playback();

const outcome = $derived.by((): Outcome => {
	try {
		return { schedule: roundRobin(processes, quantum), error: null };
	} catch (failure) {
		if (failure instanceof RangeError)
			return { schedule: null, error: failure.message };
		throw failure;
	}
});

const makespan = $derived(outcome.schedule?.segments.at(-1)?.end ?? 0);
const snapshot = $derived(
	outcome.schedule ? snapshotAt(outcome.schedule, playback.tick) : null,
);
const story = $derived(
	outcome.schedule ? narrate(outcome.schedule, playback.tick) : "",
);

$effect(() => {
	const end = makespan;
	untrack(() => playback.load(end));
});

$effect(() => () => playback.destroy());

playCues(() => snapshot);
</script>

<div class="simulator">
	<Frame class="workspace">
		<section class="view" aria-label="Simulation">
			{#if outcome.schedule && snapshot}
				<p class="visually-hidden" aria-live="polite">{story}</p>
				<Stage schedule={outcome.schedule} {snapshot} time={playback.time} />
				<div class="timeline">
					<TimelineChart
						schedule={outcome.schedule}
						time={playback.time}
						isLive={playback.isPlaying}
					/>
				</div>
				<PlaybackControls {playback} />
			{:else}
				<p class="error" role="alert">{outcome.error}</p>
			{/if}
		</section>

		<section class="workload" aria-labelledby="workload-title">
			<header class="heading">
				<h2 id="workload-title" class="title">Processes</h2>
				<p class="hint">
					Edit arrival and burst. Results fill in as the clock reaches them.
				</p>
				<span class="quantum">
					<span class="eyebrow tone-muted">Quantum</span>
					<Scrubber
						value={quantum}
						min={1}
						max={20}
						label="Time quantum"
						onChange={(value) => (quantum = value)}
					/>
				</span>
			</header>
			<WorkloadTable
				{processes}
				results={outcome.schedule?.results}
				statuses={snapshot?.statuses}
				time={playback.tick}
				onChange={(next) => (processes = next)}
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

.workload {
	border-top: var(--hairline);
}

.heading {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	grid-template-areas: "title quantum";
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

.quantum {
	grid-area: quantum;
	display: inline-flex;
	align-items: center;
	gap: var(--space-2);
}

@media (min-width: 768px) {
	.heading {
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: "title hint quantum";
		align-items: baseline;
	}

	.hint {
		display: block;
	}
}

.error {
	padding: var(--space-10) var(--gutter);
	color: var(--color-danger);
}
</style>
