<script lang="ts">
interface Props {
	value: number;
	min: number;
	max: number;
	label: string;
	format?: (value: number) => string;
	onChange: (value: number) => void;
}

let {
	value,
	min,
	max,
	label,
	format = (current) => String(current),
	onChange,
}: Props = $props();

const PAGE_STEP = 5;
const PIXELS_PER_STEP = 8;

const KEY_STEPS: Record<string, (current: number) => number> = {
	ArrowRight: (current) => current + 1,
	ArrowUp: (current) => current + 1,
	ArrowLeft: (current) => current - 1,
	ArrowDown: (current) => current - 1,
	PageUp: (current) => current + PAGE_STEP,
	PageDown: (current) => current - PAGE_STEP,
	Home: () => min,
	End: () => max,
};

interface Drag {
	pointerId: number;
	startX: number;
	startValue: number;
	tapStep: number;
	hasMoved: boolean;
}

let drag = $state<Drag | null>(null);

const fill = $derived(max === min ? 0 : (value - min) / (max - min));

function emit(next: number): void {
	const clamped = Math.min(Math.max(Math.round(next), min), max);
	if (clamped !== value) onChange(clamped);
}

function onKeydown(event: KeyboardEvent): void {
	const step = KEY_STEPS[event.key];
	if (!step) return;
	event.preventDefault();
	emit(step(value));
}

function onPointerDown(event: PointerEvent): void {
	if (event.button !== 0) return;
	const target = event.currentTarget as HTMLElement;
	target.focus();
	target.setPointerCapture?.(event.pointerId);
	const hint = (event.target as HTMLElement).closest<HTMLElement>(
		"[data-step]",
	);
	drag = {
		pointerId: event.pointerId,
		startX: event.clientX,
		startValue: value,
		tapStep: Number(hint?.dataset.step ?? 0),
		hasMoved: false,
	};
}

function onPointerMove(event: PointerEvent): void {
	if (!drag || event.pointerId !== drag.pointerId) return;
	const steps = Math.round((event.clientX - drag.startX) / PIXELS_PER_STEP);
	if (steps !== 0) drag.hasMoved = true;
	if (drag.hasMoved) emit(drag.startValue + steps);
}

function release(event: PointerEvent): void {
	(event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
	drag = null;
}

function onPointerUp(event: PointerEvent): void {
	if (!drag || event.pointerId !== drag.pointerId) return;
	if (!drag.hasMoved && drag.tapStep !== 0) emit(value + drag.tapStep);
	release(event);
}

function onPointerCancel(event: PointerEvent): void {
	if (!drag || event.pointerId !== drag.pointerId) return;
	release(event);
}
</script>

<span
	class="scrubber numeric"
	role="spinbutton"
	tabindex="0"
	aria-label={label}
	aria-valuenow={value}
	aria-valuemin={min}
	aria-valuemax={max}
	aria-valuetext={format(value)}
	data-dragging={drag ? "" : undefined}
	style:--fill={fill}
	onkeydown={onKeydown}
	onpointerdown={onPointerDown}
	onpointermove={onPointerMove}
	onpointerup={onPointerUp}
	onpointercancel={onPointerCancel}
>
	<span class="hint" data-step="-1" aria-hidden="true">‹</span>
	<span class="value">{format(value)}</span>
	<span class="hint" data-step="1" aria-hidden="true">›</span>
</span>

<style>
.scrubber {
	position: relative;
	display: inline-grid;
	grid-template-columns: 1rem 1fr 1rem;
	align-items: center;
	width: 6.25rem;
	height: var(--control-height-sm);
	overflow: hidden;
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	font-family: var(--font-mono);
	font-size: var(--text-sm);
	cursor: ew-resize;
	touch-action: pan-y;
	user-select: none;
	transition:
		border-color var(--duration-fast) var(--ease-out),
		background-color var(--duration-fast) var(--ease-out);
}

.scrubber::after {
	content: "";
	position: absolute;
	inset: auto 0 0;
	height: 2px;
	background: var(--color-accent);
	transform: scaleX(var(--fill));
	transform-origin: left;
	opacity: 0.6;
}

.value {
	text-align: center;
}

.hint {
	align-self: stretch;
	display: grid;
	place-items: center;
	color: var(--color-text-faint);
	transition: color var(--duration-fast) var(--ease-out);
}

.scrubber:focus-visible {
	outline-offset: 2px;
}

.scrubber[data-dragging] {
	border-color: var(--color-accent);
	background: var(--color-accent-wash);
}

.scrubber[data-dragging]::after {
	opacity: 1;
}

.scrubber[data-dragging] .hint {
	color: var(--color-accent);
}

@media (pointer: coarse) {
	.scrubber {
		grid-template-columns: 2rem 1fr 2rem;
		height: var(--control-height);
	}

	.hint {
		font-size: var(--text-lg);
		color: var(--color-text-muted);
	}
}

@media (hover: hover) {
	.scrubber:hover {
		border-color: var(--color-accent);
	}

	.scrubber:hover .hint {
		color: var(--color-text-muted);
	}
}
</style>
