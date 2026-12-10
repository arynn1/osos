// Banner-styled SVG of a schedule at a point in time. Layout follows docs/banner.svg.
import { processColorIndex } from "#lib/algorithms/timeline.ts";
import { summarizeAt } from "#lib/scheduling/shared/metrics.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";

export const IMAGE_WIDTH = 1200;
export const IMAGE_HEIGHT = 440;

export interface ImageTheme {
	background: string;
	surface: string;
	text: string;
	muted: string;
	faint: string;
	accent: string;
	glow: string;
	onProcess: string;
	processes: readonly string[];
}

export interface GanttImage {
	schedule: Schedule;
	time: number;
	title: string;
	details: readonly string[];
}

type Segment = Schedule["segments"][number];

const SANS =
	"ui-sans-serif, system-ui, -apple-system, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const TRACK = { x: 100, y: 156, width: 1000, height: 78 };
const AXIS_Y = TRACK.y + TRACK.height;
const STATS_Y = 300;
const STAT_WIDTH = 200;
const INSET = 4;
const GAP = 2;
const MIN_LABEL_WIDTH = 28;
const MIN_TICK_SPACING = 28;
const EMPTY =
	'fill="#ffffff" fill-opacity="0.03" stroke="#ffffff" stroke-opacity="0.06"';

const ENTITIES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
};

const escapeXml = (text: string): string =>
	text.replace(/[&<>"]/g, (character) => ENTITIES[character] ?? character);

const round = (value: number): number => Math.round(value * 10) / 10;

function frame(theme: ImageTheme): string {
	return `<defs>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/></pattern>
<radialGradient id="glow" cx="78%" cy="10%" r="65%"><stop offset="0" stop-color="${theme.glow}" stop-opacity="0.28"/><stop offset="0.5" stop-color="${theme.accent}" stop-opacity="0.07"/><stop offset="1" stop-color="${theme.background}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${IMAGE_WIDTH}" height="${IMAGE_HEIGHT}" fill="${theme.background}"/>
<rect width="${IMAGE_WIDTH}" height="${IMAGE_HEIGHT}" fill="url(#glow)"/>
<rect width="${IMAGE_WIDTH}" height="36" fill="url(#hatch)"/>
<g stroke="#ffffff" stroke-opacity="0.1"><line x1="0" y1="36.5" x2="${IMAGE_WIDTH}" y2="36.5"/><line x1="60.5" y1="0" x2="60.5" y2="${IMAGE_HEIGHT}"/><line x1="1139.5" y1="0" x2="1139.5" y2="${IMAGE_HEIGHT}"/></g>
<g stroke="#ffffff" stroke-opacity="0.35"><line x1="54" y1="36.5" x2="67" y2="36.5"/><line x1="60.5" y1="30" x2="60.5" y2="43"/><line x1="1133" y1="36.5" x2="1146" y2="36.5"/><line x1="1139.5" y1="30" x2="1139.5" y2="43"/></g>`;
}

function header(image: GanttImage, theme: ImageTheme): string {
	const details = [...image.details, `T = ${image.time}`].join(" · ");
	return `<g font-family="${MONO}" font-size="13" letter-spacing="1.2">
<text x="100" y="84" fill="${theme.accent}">OSOS / CPU SCHEDULING</text>
<text x="1100" y="84" text-anchor="end" fill="${theme.faint}">${escapeXml(details.toUpperCase())}</text>
</g>
<rect x="100" y="104" width="16" height="16" rx="2" fill="${theme.accent}"/>
<text x="126" y="121" font-family="${SANS}" font-size="28" font-weight="600" letter-spacing="-0.6" fill="${theme.text}">${escapeXml(image.title)}</text>`;
}

function label(text: string, center: number, theme: ImageTheme): string {
	return `<text x="${round(center)}" y="${TRACK.y + 45}" fill="${theme.onProcess}">${escapeXml(text)}</text>`;
}

function block(
	segment: Segment,
	time: number,
	unit: number,
	theme: ImageTheme,
): string {
	const x = round(TRACK.x + INSET + segment.start * unit);
	const width = round((segment.end - segment.start) * unit - GAP);
	const y = TRACK.y + INSET;
	const height = TRACK.height - 2 * INSET;
	const box = `x="${x}" y="${y}" width="${width}" height="${height}" rx="2"`;

	if (segment.start >= time) return `<rect ${box} ${EMPTY}/>`;
	if (segment.kind === "idle") return `<rect ${box} fill="url(#hatch)"/>`;

	const color = theme.processes[processColorIndex(segment.process) - 1];
	const shown = round(Math.min(width, (time - segment.start) * unit));
	const isPartial = shown < width;
	const text =
		shown >= MIN_LABEL_WIDTH
			? label(segment.process, x + shown / 2, theme)
			: "";
	const base = isPartial
		? `<rect ${box} fill="${color}" fill-opacity="0.22"/><rect x="${x}" y="${y}" width="${shown}" height="${height}" rx="2" fill="${color}"/>`
		: `<rect ${box} fill="${color}"/>`;
	return base + text;
}

function track(image: GanttImage, unit: number, theme: ImageTheme): string {
	const blocks = image.schedule.segments
		.map((segment) => block(segment, image.time, unit, theme))
		.join("");
	return `<rect x="${TRACK.x}" y="${TRACK.y}" width="${TRACK.width}" height="${TRACK.height}" rx="3" fill="${theme.surface}" stroke="#ffffff" stroke-opacity="0.1"/>
<g font-family="${MONO}" font-size="15" font-weight="500" text-anchor="middle">${blocks}</g>`;
}

function shownTicks(boundaries: readonly number[], unit: number): number[] {
	const end = boundaries.at(-1) ?? 0;
	const gap = (a: number, b: number): number => Math.abs(b - a) * unit;
	const kept: number[] = [];
	for (const boundary of boundaries.slice(0, -1)) {
		const previous = kept.at(-1);
		const fitsBefore =
			previous === undefined || gap(previous, boundary) >= MIN_TICK_SPACING;
		if (fitsBefore && gap(boundary, end) >= MIN_TICK_SPACING)
			kept.push(boundary);
	}
	return [...kept, end];
}

function axis(image: GanttImage, unit: number, theme: ImageTheme): string {
	const total = image.schedule.segments.at(-1)?.end ?? 0;
	const reached = [
		...new Set([0, ...image.schedule.segments.map(({ end }) => end)]),
	].filter((boundary) => boundary <= image.time || boundary === total);
	const at = (boundary: number): number =>
		round(TRACK.x + INSET + boundary * unit - GAP / 2);

	const ticks = reached
		.filter((boundary) => boundary <= image.time)
		.map(
			(boundary) =>
				`<line x1="${at(boundary)}" y1="${AXIS_Y + 8}" x2="${at(boundary)}" y2="${AXIS_Y + 14}"/>`,
		)
		.join("");
	const labels = shownTicks(reached, unit)
		.map((boundary, index, all) => {
			const anchor =
				index === 0 ? "start" : index === all.length - 1 ? "end" : "middle";
			const x =
				index === 0
					? TRACK.x
					: index === all.length - 1
						? TRACK.x + TRACK.width
						: at(boundary);
			const dim = boundary > image.time ? ' fill-opacity="0.6"' : "";
			return `<text x="${round(x)}" y="${AXIS_Y + 32}" text-anchor="${anchor}"${dim}>${boundary}</text>`;
		})
		.join("");
	return `<g font-family="${MONO}" font-size="12" fill="${theme.faint}"><g stroke="${theme.faint}">${ticks}</g>${labels}</g>`;
}

function playhead(image: GanttImage, unit: number, theme: ImageTheme): string {
	const total = image.schedule.segments.at(-1)?.end ?? 0;
	if (total === 0 || image.time >= total) return "";
	const x = round(TRACK.x + INSET + image.time * unit - GAP / 2);
	const top = TRACK.y - 10;
	return `<rect x="${round(x - 1)}" y="${top}" width="2" height="${TRACK.height + 20}" fill="${theme.accent}"/><rect x="${round(x - 4)}" y="${top}" width="8" height="8" fill="${theme.accent}"/>`;
}

function stats(image: GanttImage, theme: ImageTheme): string {
	const summary = summarizeAt(image.schedule, image.time);
	const average = (value: number | undefined): string =>
		value === undefined ? "—" : value.toFixed(2);
	const items: readonly (readonly [string, string])[] = [
		["Done", `${summary.done} / ${summary.total}`],
		["Avg waiting", average(summary.averageWaiting)],
		["Avg turnaround", average(summary.averageTurnaround)],
		["Avg response", average(summary.averageResponse)],
		[
			"CPU utilization",
			summary.utilization === undefined
				? "—"
				: `${Math.round(summary.utilization * 100)}%`,
		],
	];

	const columns = items
		.map(([name, value], index) => {
			const x = TRACK.x + index * STAT_WIDTH;
			return `<text x="${x}" y="${STATS_Y + 32}" font-family="${MONO}" font-size="11" letter-spacing="1.2" fill="${theme.faint}">${name.toUpperCase()}</text><text x="${x}" y="${STATS_Y + 72}" font-family="${SANS}" font-size="30" font-weight="500" letter-spacing="-0.5" fill="${theme.text}">${value}</text>`;
		})
		.join("");
	return `<line x1="${TRACK.x}" y1="${STATS_Y + 0.5}" x2="${TRACK.x + TRACK.width}" y2="${STATS_Y + 0.5}" stroke="#ffffff" stroke-opacity="0.1"/>${columns}`;
}

export function ganttSvg(image: GanttImage, theme: ImageTheme): string {
	const total = image.schedule.segments.at(-1)?.end ?? 0;
	const unit = total === 0 ? 0 : (TRACK.width - 2 * INSET + GAP) / total;
	const description = `${image.title} timeline at t = ${image.time}`;

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${IMAGE_WIDTH}" height="${IMAGE_HEIGHT}" viewBox="0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}" role="img" aria-label="${escapeXml(description)}">
${frame(theme)}
${header(image, theme)}
${track(image, unit, theme)}
${playhead(image, unit, theme)}
${axis(image, unit, theme)}
${stats(image, theme)}
</svg>`;
}

export function ganttDetails(options: {
	quantum?: number;
	preemptive?: boolean;
}): string[] {
	const mode =
		options.preemptive === undefined
			? []
			: [options.preemptive ? "Preemptive" : "Non-preemptive"];
	const quantum =
		options.quantum === undefined ? [] : [`Q = ${options.quantum}`];
	return [...mode, ...quantum];
}
