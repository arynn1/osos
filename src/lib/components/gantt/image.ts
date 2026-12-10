// Banner-styled SVG of one or more schedules at a point in time. Layout follows docs/banner.svg.
import { processColorIndex } from "#lib/algorithms/timeline.ts";
import { summarizeAt } from "#lib/scheduling/shared/metrics.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";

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

export interface GanttRow {
	label: string;
	schedule: Schedule;
	details: readonly string[];
}

export interface GanttImage {
	title: string;
	time: number;
	details: readonly string[];
	rows: readonly GanttRow[];
}

interface Scale {
	unit: number;
	end: number;
	time: number;
}

type Segment = Schedule["segments"][number];

const WIDTH = 1200;
const SINGLE_HEIGHT = 440;
const TRACK_X = 100;
const TRACK_WIDTH = 1000;
const FIRST_Y = 156;
const SINGLE_TRACK = 78;
const STACKED_TRACK = 56;
const STACKED_LABEL = 34;
const STACKED_ROW = 140;
const STATS_Y = 300;
const STAT_WIDTH = 200;
const INSET = 4;
const GAP = 2;
const MIN_LABEL_WIDTH = 28;
const MIN_TICK_SPACING = 28;
const SANS =
	"ui-sans-serif, system-ui, -apple-system, Helvetica, Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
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

const endOf = (schedule: Schedule): number =>
	schedule.segments.at(-1)?.end ?? 0;

const xAt = (scale: Scale, time: number): number =>
	round(TRACK_X + INSET + time * scale.unit - GAP / 2);

function frame(height: number, theme: ImageTheme): string {
	return `<defs>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/></pattern>
<radialGradient id="glow" cx="78%" cy="10%" r="65%"><stop offset="0" stop-color="${theme.glow}" stop-opacity="0.28"/><stop offset="0.5" stop-color="${theme.accent}" stop-opacity="0.07"/><stop offset="1" stop-color="${theme.background}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${WIDTH}" height="${height}" fill="${theme.background}"/>
<rect width="${WIDTH}" height="${height}" fill="url(#glow)"/>
<rect width="${WIDTH}" height="36" fill="url(#hatch)"/>
<g stroke="#ffffff" stroke-opacity="0.1"><line x1="0" y1="36.5" x2="${WIDTH}" y2="36.5"/><line x1="60.5" y1="0" x2="60.5" y2="${height}"/><line x1="1139.5" y1="0" x2="1139.5" y2="${height}"/></g>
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

function block(
	segment: Segment,
	scale: Scale,
	y: number,
	height: number,
	theme: ImageTheme,
): string {
	const x = round(TRACK_X + INSET + segment.start * scale.unit);
	const width = round((segment.end - segment.start) * scale.unit - GAP);
	const top = y + INSET;
	const inner = height - 2 * INSET;
	const box = `x="${x}" y="${top}" width="${width}" height="${inner}" rx="2"`;

	if (segment.start >= scale.time) return `<rect ${box} ${EMPTY}/>`;
	if (segment.kind === "idle") return `<rect ${box} fill="url(#hatch)"/>`;

	const color = theme.processes[processColorIndex(segment.process) - 1];
	const shown = round(
		Math.min(width, (scale.time - segment.start) * scale.unit),
	);
	const base =
		shown < width
			? `<rect ${box} fill="${color}" fill-opacity="0.22"/><rect x="${x}" y="${top}" width="${shown}" height="${inner}" rx="2" fill="${color}"/>`
			: `<rect ${box} fill="${color}"/>`;
	if (shown < MIN_LABEL_WIDTH) return base;
	return `${base}<text x="${round(x + shown / 2)}" y="${round(y + height / 2 + 5)}" fill="${theme.onProcess}">${escapeXml(segment.process)}</text>`;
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

function tickLabel(
	boundary: number,
	isFirst: boolean,
	scale: Scale,
	y: number,
): string {
	const atEdge = boundary === scale.end;
	const anchor = isFirst ? "start" : atEdge ? "end" : "middle";
	const x = isFirst
		? TRACK_X
		: atEdge
			? TRACK_X + TRACK_WIDTH
			: xAt(scale, boundary);
	const dim = boundary > scale.time ? ' fill-opacity="0.6"' : "";
	return `<text x="${x}" y="${y}" text-anchor="${anchor}"${dim}>${boundary}</text>`;
}

function axis(
	schedule: Schedule,
	scale: Scale,
	bottom: number,
	theme: ImageTheme,
): string {
	const end = endOf(schedule);
	const reached = [
		...new Set([0, ...schedule.segments.map((segment) => segment.end)]),
	].filter((boundary) => boundary <= scale.time || boundary === end);
	const ticks = reached
		.filter((boundary) => boundary <= scale.time)
		.map(
			(boundary) =>
				`<line x1="${xAt(scale, boundary)}" y1="${bottom + 8}" x2="${xAt(scale, boundary)}" y2="${bottom + 14}"/>`,
		)
		.join("");
	const labels = shownTicks(reached, scale.unit)
		.map((boundary, index) =>
			tickLabel(boundary, index === 0, scale, bottom + 32),
		)
		.join("");
	return `<g font-family="${MONO}" font-size="12" fill="${theme.faint}"><g stroke="${theme.faint}">${ticks}</g>${labels}</g>`;
}

function lane(
	schedule: Schedule,
	scale: Scale,
	y: number,
	height: number,
	theme: ImageTheme,
): string {
	const blocks = schedule.segments
		.map((segment) => block(segment, scale, y, height, theme))
		.join("");
	const x = xAt(scale, scale.time);
	const playhead =
		scale.end > 0 && scale.time < scale.end
			? `<rect x="${round(x - 1)}" y="${y - 10}" width="2" height="${height + 20}" fill="${theme.accent}"/><rect x="${round(x - 4)}" y="${y - 10}" width="8" height="8" fill="${theme.accent}"/>`
			: "";
	return `<rect x="${TRACK_X}" y="${y}" width="${TRACK_WIDTH}" height="${height}" rx="3" fill="${theme.surface}" stroke="#ffffff" stroke-opacity="0.1"/>
<g font-family="${MONO}" font-size="15" font-weight="500" text-anchor="middle">${blocks}</g>
${playhead}
${axis(schedule, scale, y + height, theme)}`;
}

function statValues(
	schedule: Schedule,
	time: number,
): (readonly [string, string])[] {
	const summary = summarizeAt(schedule, time);
	const average = (value: number | undefined): string =>
		value === undefined ? "—" : value.toFixed(2);
	return [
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
}

function statsRow(schedule: Schedule, time: number, theme: ImageTheme): string {
	const columns = statValues(schedule, time)
		.map(([name, value], index) => {
			const x = TRACK_X + index * STAT_WIDTH;
			return `<text x="${x}" y="${STATS_Y + 32}" font-family="${MONO}" font-size="11" letter-spacing="1.2" fill="${theme.faint}">${name.toUpperCase()}</text><text x="${x}" y="${STATS_Y + 72}" font-family="${SANS}" font-size="30" font-weight="500" letter-spacing="-0.5" fill="${theme.text}">${value}</text>`;
		})
		.join("");
	return `<line x1="${TRACK_X}" y1="${STATS_Y + 0.5}" x2="${TRACK_X + TRACK_WIDTH}" y2="${STATS_Y + 0.5}" stroke="#ffffff" stroke-opacity="0.1"/>${columns}`;
}

function rowHeading(
	row: GanttRow,
	time: number,
	y: number,
	theme: ImageTheme,
): string {
	const details = row.details.length > 0 ? ` ${row.details.join(" · ")}` : "";
	const stats = statValues(row.schedule, time)
		.map(([name, value]) => `${name.replace("Avg ", "")} ${value}`)
		.join(" · ");
	return `<text x="${TRACK_X}" y="${y}" font-family="${SANS}" font-size="17" font-weight="600" fill="${theme.text}">${escapeXml(row.label)}<tspan font-family="${MONO}" font-size="12" font-weight="400" fill="${theme.faint}">${escapeXml(details.toUpperCase())}</tspan></text>
<text x="${TRACK_X + TRACK_WIDTH}" y="${y}" text-anchor="end" font-family="${MONO}" font-size="12" fill="${theme.muted}">${escapeXml(stats.toUpperCase())}</text>`;
}

function body(image: GanttImage, scale: Scale, theme: ImageTheme): string {
	const [only] = image.rows;
	if (image.rows.length === 1 && only)
		return `${lane(only.schedule, scale, FIRST_Y, SINGLE_TRACK, theme)}
${statsRow(only.schedule, image.time, theme)}`;

	return image.rows
		.map((row, index) => {
			const top = FIRST_Y + index * STACKED_ROW;
			return `${rowHeading(row, image.time, top + 14, theme)}
${lane(row.schedule, scale, top + STACKED_LABEL, STACKED_TRACK, theme)}`;
		})
		.join("\n");
}

export function imageHeight(image: GanttImage): number {
	return image.rows.length === 1
		? SINGLE_HEIGHT
		: FIRST_Y + image.rows.length * STACKED_ROW + 24;
}

export function ganttSvg(image: GanttImage, theme: ImageTheme): string {
	const end = Math.max(0, ...image.rows.map((row) => endOf(row.schedule)));
	const scale: Scale = {
		unit: end === 0 ? 0 : (TRACK_WIDTH - 2 * INSET + GAP) / end,
		end,
		time: image.time,
	};
	const height = imageHeight(image);
	const description = `${image.title} timeline at t = ${image.time}`;

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" role="img" aria-label="${escapeXml(description)}">
${frame(height, theme)}
${header(image, theme)}
${body(image, scale, theme)}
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
