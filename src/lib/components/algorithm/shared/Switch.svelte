<script lang="ts">
interface Props {
	checked: boolean;
	label: string;
	onChange: (checked: boolean) => void;
}

let { checked, label, onChange }: Props = $props();
</script>

<button
	type="button"
	class="switch"
	role="switch"
	aria-checked={checked}
	aria-label={label}
	onclick={() => onChange(!checked)}
>
	<span class="thumb" aria-hidden="true"></span>
</button>

<style>
.switch {
	display: inline-flex;
	align-items: center;
	width: 2.75rem;
	height: 1.5rem;
	padding: 3px;
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	background: var(--color-surface);
	transition:
		border-color var(--duration-fast) var(--ease-out),
		background-color var(--duration-fast) var(--ease-out);
}

.thumb {
	display: block;
	width: 1rem;
	height: 1rem;
	border-radius: var(--radius);
	background: var(--color-text-muted);
	transition:
		transform var(--duration-fast) var(--ease-out),
		background-color var(--duration-fast) var(--ease-out);
}

.switch[aria-checked="true"] {
	border-color: var(--color-accent);
	background: var(--color-accent-wash);
}

.switch[aria-checked="true"] .thumb {
	background: var(--color-accent);
	transform: translateX(1.25rem);
}

.switch:focus-visible {
	outline-offset: 2px;
}

@media (hover: hover) {
	.switch:hover {
		border-color: var(--color-accent);
	}

	.switch[aria-checked="false"]:hover .thumb {
		background: var(--color-text);
	}
}
</style>
