<script lang="ts" module>
// Select-only combobox with a styled listbox popup.
export interface SelectOption {
	value: string;
	label: string;
	description?: string;
}
</script>

<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import ChevronDown from "@lucide/svelte/icons/chevron-down";

interface Props {
	options: readonly SelectOption[];
	value: string;
	label: string;
	placeholder?: string;
	onChange: (value: string) => void;
}

let { options, value, label, placeholder = "", onChange }: Props = $props();

const id = $props.id();

let isOpen = $state(false);
let active = $state(0);
let root = $state<HTMLElement>();

const selectedIndex = $derived(
	options.findIndex((option) => option.value === value),
);
const current = $derived(options[selectedIndex]);

const optionId = (index: number): string => `${id}-option-${index}`;

function open(): void {
	active = Math.max(selectedIndex, 0);
	isOpen = true;
}

function close(): void {
	isOpen = false;
}

function choose(index: number): void {
	const option = options[index];
	close();
	if (option && option.value !== value) onChange(option.value);
}

const clampIndex = (index: number): number =>
	Math.min(Math.max(index, 0), options.length - 1);

const OPEN_KEYS = new Set(["ArrowDown", "ArrowUp", "Enter", " "]);

function onKeydown(event: KeyboardEvent): void {
	if (!isOpen) {
		if (!OPEN_KEYS.has(event.key)) return;
		event.preventDefault();
		open();
		return;
	}
	const moves: Record<string, () => number> = {
		ArrowDown: () => active + 1,
		ArrowUp: () => active - 1,
		Home: () => 0,
		End: () => options.length - 1,
	};
	const move = moves[event.key];
	if (move) {
		event.preventDefault();
		active = clampIndex(move());
	} else if (event.key === "Enter" || event.key === " ") {
		event.preventDefault();
		choose(active);
	} else if (event.key === "Escape" || event.key === "Tab") {
		close();
	}
}

function onWindowPointerDown(event: PointerEvent): void {
	if (isOpen && !root?.contains(event.target as Node)) close();
}
</script>

<svelte:window onpointerdown={onWindowPointerDown} />

<div class="select" bind:this={root}>
	<div
		class="trigger"
		role="combobox"
		tabindex="0"
		aria-label={label}
		aria-controls="{id}-listbox"
		aria-expanded={isOpen}
		aria-haspopup="listbox"
		aria-activedescendant={isOpen ? optionId(active) : undefined}
		title={current?.label ?? placeholder}
		onclick={() => (isOpen ? close() : open())}
		onkeydown={onKeydown}
		onblur={close}
	>
		<span class="value">{current?.label ?? placeholder}</span>
		<ChevronDown class="chevron" size={14} aria-hidden="true" />
	</div>
	<div
		id="{id}-listbox"
		class="listbox"
		role="listbox"
		aria-label={label}
		hidden={!isOpen}
	>
		{#each options as option, index (option.value)}
			<div
				id={optionId(index)}
				class="option"
				role="option"
				tabindex="-1"
				aria-selected={index === selectedIndex}
				data-active={index === active || undefined}
				title={option.description}
				onpointerdown={(event) => event.preventDefault()}
				onpointerenter={() => (active = index)}
				onclick={() => choose(index)}
				onkeydown={onKeydown}
			>
				<span class="mark" aria-hidden="true">
					{#if index === selectedIndex}
						<Check size={12} strokeWidth={2} />
					{/if}
				</span>
				{option.label}
			</div>
		{/each}
	</div>
</div>

<style>
.select {
	position: relative;
	display: inline-block;
	inline-size: var(--select-inline-size, 9rem);
}

.trigger {
	display: inline-grid;
	grid-template-columns: minmax(0, 1fr) auto;
	align-items: center;
	gap: var(--space-1);
	inline-size: 100%;
	height: var(--control-height-sm);
	padding-inline: var(--space-2);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	background: var(--color-surface);
	font-family: var(--font-mono);
	font-size: var(--text-xs);
	cursor: pointer;
	user-select: none;
	transition: border-color var(--duration-fast) var(--ease-out);
}

.trigger:hover,
.trigger:focus-visible,
.trigger[aria-expanded="true"] {
	border-color: var(--color-accent);
}

.value {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.trigger :global(.chevron) {
	color: var(--color-text-muted);
	transition: transform var(--duration-fast) var(--ease-out);
}

.trigger[aria-expanded="true"] :global(.chevron) {
	transform: rotate(180deg);
}

.listbox {
	position: absolute;
	inset-block-start: calc(100% + var(--space-1));
	inset-inline-end: 0;
	z-index: var(--z-raised);
	min-inline-size: 100%;
	inline-size: max-content;
	padding: var(--space-1);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	background: var(--color-surface-raised);
}

@media (pointer: coarse) {
	.trigger {
		height: var(--control-height);
		font-size: var(--text-sm);
	}

	.option {
		padding-block: var(--space-2);
		font-size: var(--text-sm);
	}
}

.listbox[hidden] {
	display: none;
}

.option {
	display: grid;
	grid-template-columns: 12px auto;
	align-items: center;
	gap: var(--space-2);
	padding: var(--space-1) var(--space-2);
	border-radius: var(--radius);
	font-family: var(--font-mono);
	font-size: var(--text-xs);
	color: var(--color-text-muted);
	cursor: pointer;
}

.option[data-active] {
	background: var(--color-tint-strong);
	color: var(--color-text);
}

.option[aria-selected="true"] {
	color: var(--color-accent);
}
</style>
