<script lang="ts">
import {
	type AuroraColors,
	type AuroraRenderer,
	createAuroraRenderer,
	type Rgb,
} from "./renderer.ts";

const PIXEL_RATIO_CAP = 1.25;
const FADE_MS = 1400;
const STILL_TIME = 18;
const CURSOR_SWAY = 0.05;
const SWAY_EASING = 0.04;

let container = $state<HTMLDivElement>();
let canvas = $state<HTMLCanvasElement>();
let isLive = $state(false);

function readColors(element: HTMLElement): AuroraColors {
	const probe = document.createElement("canvas").getContext("2d", {
		willReadFrequently: true,
	});
	const style = getComputedStyle(element);
	const read = (token: string): Rgb => {
		if (!probe) return [0, 0, 0];
		probe.clearRect(0, 0, 1, 1);
		probe.fillStyle = style.getPropertyValue(token).trim();
		probe.fillRect(0, 0, 1, 1);
		const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
		return [r / 255, g / 255, b / 255];
	};
	return {
		tintA: read("--color-aurora-a"),
		tintB: read("--color-aurora-b"),
		tintC: read("--color-aurora-c"),
		base: read("--color-bg"),
	};
}

function animate(
	host: HTMLDivElement,
	surface: HTMLCanvasElement,
	renderer: AuroraRenderer,
): () => void {
	const colors = readColors(host);
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	const sway: [number, number] = [0, 0];
	const target: [number, number] = [0, 0];
	const startedAt = performance.now();
	let frame = 0;
	let isVisible = true;

	const draw = (now: number): void => {
		const still = reducedMotion.matches;
		sway[0] += (target[0] - sway[0]) * SWAY_EASING;
		sway[1] += (target[1] - sway[1]) * SWAY_EASING;
		renderer.draw(
			{
				time: still ? STILL_TIME : STILL_TIME + (now - startedAt) / 1000,
				sway: still ? [0, 0] : sway,
				fade: still ? 1 : Math.min((now - startedAt) / FADE_MS, 1),
			},
			colors,
		);
	};

	const loop = (now: number): void => {
		draw(now);
		frame = requestAnimationFrame(loop);
	};

	const sync = (): void => {
		cancelAnimationFrame(frame);
		frame = 0;
		if (reducedMotion.matches) {
			draw(performance.now());
			return;
		}
		if (isVisible && !document.hidden) frame = requestAnimationFrame(loop);
	};

	const resize = (): void => {
		const ratio = Math.min(window.devicePixelRatio || 1, PIXEL_RATIO_CAP);
		renderer.resize(
			Math.max(1, Math.round(surface.clientWidth * ratio)),
			Math.max(1, Math.round(surface.clientHeight * ratio)),
		);
		draw(performance.now());
	};

	const follow = (event: PointerEvent): void => {
		target[0] = (event.clientX / window.innerWidth - 0.5) * 2 * CURSOR_SWAY;
		target[1] = (0.5 - event.clientY / window.innerHeight) * 2 * CURSOR_SWAY;
	};

	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(surface);
	const visibility = new IntersectionObserver(([entry]) => {
		isVisible = entry?.isIntersecting ?? true;
		sync();
	});
	visibility.observe(host);
	document.addEventListener("visibilitychange", sync);
	reducedMotion.addEventListener("change", sync);
	window.addEventListener("pointermove", follow, { passive: true });

	resize();
	sync();

	return () => {
		cancelAnimationFrame(frame);
		resizeObserver.disconnect();
		visibility.disconnect();
		document.removeEventListener("visibilitychange", sync);
		reducedMotion.removeEventListener("change", sync);
		window.removeEventListener("pointermove", follow);
	};
}

$effect(() => {
	if (!container || !canvas) return;
	const renderer = createAuroraRenderer(canvas);
	if (!renderer) return;
	isLive = true;
	const stop = animate(container, canvas, renderer);
	return () => {
		stop();
		renderer.destroy();
		isLive = false;
	};
});
</script>

<div
	bind:this={container}
	class="aurora"
	data-live={isLive || undefined}
	aria-hidden="true"
>
	<canvas bind:this={canvas} class="surface"></canvas>
</div>

<style>
.aurora {
	position: absolute;
	inset: 0;
	overflow: hidden;
	background:
		radial-gradient(
			120% 60% at 30% 100%,
			color-mix(in oklch, var(--color-aurora-b) 55%, transparent),
			transparent 70%
		),
		radial-gradient(
			80% 50% at 85% 95%,
			color-mix(in oklch, var(--color-aurora-c) 45%, transparent),
			transparent 70%
		),
		var(--color-bg);
}

.surface {
	display: block;
	width: 100%;
	height: 100%;
	max-width: none;
	opacity: 0;
	filter: saturate(1.16) brightness(1.1);
}

.aurora[data-live] .surface {
	opacity: 1;
}
</style>
