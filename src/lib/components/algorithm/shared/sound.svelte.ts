// Synthesised blips for simulator events, with a remembered mute.
import type { Snapshot } from "#lib/scheduling/shared/snapshot.ts";
import { type Cue, cuesBetween } from "./cues.ts";

const STORAGE_KEY = "osos:muted";
const VOLUME = 0.06;
const NOTE_SECONDS = 0.14;
const NOTE_GAP_SECONDS = 0.07;
const CUE_GAP_SECONDS = 0.09;

const NOTES: Record<Cue, readonly number[]> = {
	complete: [523.25, 659.25, 783.99],
	preempt: [659.25, 440],
	arrive: [987.77],
	dispatch: [523.25, 783.99],
};

const storage = (): Storage | null =>
	typeof localStorage === "undefined" ? null : localStorage;

export class Sound {
	isMuted = $state(false);

	#context: AudioContext | null = null;

	restore(): void {
		this.isMuted = storage()?.getItem(STORAGE_KEY) === "true";
	}

	toggle(): void {
		this.isMuted = !this.isMuted;
		storage()?.setItem(STORAGE_KEY, String(this.isMuted));
		if (!this.isMuted) this.unlock();
	}

	unlock(): void {
		if (this.isMuted || typeof AudioContext === "undefined") return;
		this.#context ??= new AudioContext();
		if (this.#context.state === "suspended") void this.#context.resume();
	}

	play(cues: readonly Cue[]): void {
		const context = this.#context;
		if (this.isMuted || !context || context.state !== "running") return;
		cues.forEach((cue, index) => {
			const startsAt = context.currentTime + index * CUE_GAP_SECONDS;
			NOTES[cue].forEach((frequency, note) => {
				this.#note(context, frequency, startsAt + note * NOTE_GAP_SECONDS);
			});
		});
	}

	#note(context: AudioContext, frequency: number, at: number): void {
		const oscillator = context.createOscillator();
		const gain = context.createGain();
		oscillator.type = "triangle";
		oscillator.frequency.value = frequency;
		gain.gain.setValueAtTime(0.0001, at);
		gain.gain.exponentialRampToValueAtTime(VOLUME, at + 0.005);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + NOTE_SECONDS);
		oscillator.connect(gain).connect(context.destination);
		oscillator.start(at);
		oscillator.stop(at + NOTE_SECONDS);
	}
}

export const sound = new Sound();

/* Plays cues when the clock moves forward exactly one tick. */
export function playCues(snapshot: () => Snapshot | null): void {
	let previous: Snapshot | null = null;
	$effect(() => {
		const next = snapshot();
		if (previous && next && next.time === previous.time + 1)
			sound.play(cuesBetween(previous, next));
		previous = next;
	});
}
