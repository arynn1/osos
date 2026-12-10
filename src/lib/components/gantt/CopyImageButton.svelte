<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import Copy from "@lucide/svelte/icons/copy";
import Download from "@lucide/svelte/icons/download";
import X from "@lucide/svelte/icons/x";
import Button from "#lib/components/ui/Button.svelte";
import { type CopyOutcome, copyImage, readTheme, renderPng } from "./copy.ts";
import { type GanttImage, ganttSvg } from "./image.ts";

interface Props {
	image: () => GanttImage;
	filename: () => string;
}

let { image, filename }: Props = $props();

type Status = CopyOutcome | "failed" | null;

const STATUS_MS = 1600;
const LABELS: Record<Exclude<Status, null>, string> = {
	copied: "Copied",
	downloaded: "Downloaded",
	failed: "Copy failed",
};

let status = $state<Status>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

$effect(() => () => clearTimeout(timer));

function show(next: Exclude<Status, null>): void {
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

<Button variant="outline" size="sm" onclick={copy}>
	{#if status === "copied"}
		<Check size={14} aria-hidden="true" />
	{:else if status === "downloaded"}
		<Download size={14} aria-hidden="true" />
	{:else if status === "failed"}
		<X size={14} aria-hidden="true" />
	{:else}
		<Copy size={14} aria-hidden="true" />
	{/if}
	{status ? LABELS[status] : "Copy image"}
</Button>
<span class="visually-hidden" role="status"
	>{status ? LABELS[status] : ""}</span
>
