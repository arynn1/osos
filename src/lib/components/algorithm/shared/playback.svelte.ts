// Continuous play, pause, step and seek through a schedule measured in ticks.

export const TICK_MS = 700;

const clamp = (value: number, max: number): number =>
	Math.min(Math.max(value, 0), max);

export class Playback {
	time = $state(0);
	end = $state(0);
	isPlaying = $state(false);

	#frame = 0;
	#startedAt = 0;
	#startTime = 0;

	get tick(): number {
		return Math.floor(this.time);
	}

	load(end: number): void {
		this.pause();
		this.end = end;
		this.time = clamp(this.time, end);
	}

	play(): void {
		if (this.end <= 0) return;
		if (this.time >= this.end) this.time = 0;
		this.#cancel();
		this.isPlaying = true;
		this.#startedAt = performance.now();
		this.#startTime = this.time;
		this.#frame = requestAnimationFrame(this.#advance);
	}

	pause(): void {
		this.#cancel();
		this.isPlaying = false;
	}

	toggle(): void {
		if (this.isPlaying) this.pause();
		else this.play();
	}

	step(delta: number): void {
		this.pause();
		const from = delta > 0 ? Math.floor(this.time) : Math.ceil(this.time);
		this.time = clamp(from + delta, this.end);
	}

	seek(time: number): void {
		this.pause();
		this.time = clamp(Math.round(time), this.end);
	}

	destroy(): void {
		this.#cancel();
	}

	#advance = (): void => {
		const elapsed = (performance.now() - this.#startedAt) / TICK_MS;
		this.time = clamp(this.#startTime + elapsed, this.end);
		if (this.time >= this.end) this.pause();
		else this.#frame = requestAnimationFrame(this.#advance);
	};

	#cancel(): void {
		if (this.#frame !== 0) cancelAnimationFrame(this.#frame);
		this.#frame = 0;
	}
}
