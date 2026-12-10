<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import Copy from "@lucide/svelte/icons/copy";
import Download from "@lucide/svelte/icons/download";
import X from "@lucide/svelte/icons/x";
import { type CopyOutcome, copyImage, readTheme, renderPng } from "./copy.ts";
import { type GanttImage, ganttSvg } from "./image.ts";

interface Props {
	image: () => GanttImage;
	filename: () => string;
}

let { image, filename }: Props = $props();

type Status = CopyOutcome | "failed";

const STATUS_MS = 1600;
const LABELS: Record<Status, string> = {
	copied: "Image copied",
	downloaded: "Image downloaded",
	failed: "Copy failed",
};

let status = $state<Status | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

$effect(() => () => clearTimeout(timer));

function show(next: Status): void {
	status = next;
	clearTimeout(timer);
	timer = setTimeout(() => {
		status = null;
	}, STATUS_MS);
}

function copy(): void {
	const png = renderPng(ganttSvg(image(), readTheme()));
	copyImage(png, filename()).then(show, () => show("failed"));
}
</script>

<button
	type="button"
	class="copy"
	aria-label="Copy image"
	title={status ? LABELS[status] : "Copy image"}
	data-status={status ?? undefined}
	onclick={copy}
>
	{#if status === "copied"}
		<Check size={16} aria-hidden="true" />
	{:else if status === "downloaded"}
		<Download size={16} aria-hidden="true" />
	{:else if status === "failed"}
		<X size={16} aria-hidden="true" />
	{:else}
		<Copy size={16} aria-hidden="true" />
	{/if}
</button>
<span class="visually-hidden" role="status"
	>{status ? LABELS[status] : ""}</span
>

<style>
.copy {
	display: grid;
	place-items: center;
	width: var(--control-height);
	height: var(--control-height);
	border: 1px solid var(--color-line-strong);
	border-radius: var(--radius);
	transition:
		background-color var(--duration-fast) var(--ease-out),
		border-color var(--duration-fast) var(--ease-out),
		color var(--duration-fast) var(--ease-out);
}

.copy[data-status="copied"],
.copy[data-status="downloaded"] {
	border-color: var(--color-accent);
	color: var(--color-accent);
}

.copy[data-status="failed"] {
	color: var(--color-danger);
}

@media (hover: hover) {
	.copy:hover {
		border-color: var(--color-accent);
		background: var(--color-accent-wash);
	}
}
</style>
