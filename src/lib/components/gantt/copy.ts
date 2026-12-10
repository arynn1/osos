// Renders a gantt image to PNG and copies it, downloading it when the clipboard refuses.
import { PROCESS_COLORS } from "#lib/algorithms/timeline.ts";
import { downloadBlob } from "#lib/components/algorithm/shared/download.ts";
import { IMAGE_HEIGHT, IMAGE_WIDTH, type ImageTheme } from "./image.ts";

const SCALE = 2;

export type CopyOutcome = "copied" | "downloaded";

export function readTheme(
	root: Element = document.documentElement,
): ImageTheme {
	const style = getComputedStyle(root);
	const token = (name: string): string =>
		style.getPropertyValue(`--color-${name}`).trim();

	return {
		background: token("bg"),
		surface: token("surface"),
		text: token("text"),
		muted: token("text-muted"),
		faint: token("text-faint"),
		accent: token("accent"),
		glow: token("aurora-b"),
		onProcess: token("on-process"),
		processes: Array.from({ length: PROCESS_COLORS }, (_, index) =>
			token(`process-${index + 1}`),
		),
	};
}

export async function renderPng(svg: string): Promise<Blob> {
	const image = new Image();
	image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
	await image.decode();

	const canvas = document.createElement("canvas");
	canvas.width = IMAGE_WIDTH * SCALE;
	canvas.height = IMAGE_HEIGHT * SCALE;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Canvas is not available to draw the image.");
	context.drawImage(image, 0, 0, canvas.width, canvas.height);

	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) =>
				blob ? resolve(blob) : reject(new Error("Could not encode the image.")),
			"image/png",
		);
	});
}

export async function copyImage(
	png: Promise<Blob>,
	filename: string,
): Promise<CopyOutcome> {
	try {
		await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
		return "copied";
	} catch {
		downloadBlob(filename, await png);
		return "downloaded";
	}
}
