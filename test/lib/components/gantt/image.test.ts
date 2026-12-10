import { describe, expect, it } from "vitest";
import {
	type GanttImage,
	ganttDetails,
	ganttSvg,
	type ImageTheme,
	imageHeight,
} from "#lib/components/gantt/image.ts";
import type { Schedule } from "#lib/scheduling/shared/types.ts";

const theme: ImageTheme = {
	background: "bg",
	surface: "surface",
	text: "text",
	muted: "muted",
	faint: "faint",
	accent: "accent",
	glow: "glow",
	onProcess: "on-process",
	processes: Array.from({ length: 10 }, (_, index) => `p${index + 1}`),
};

const schedule: Schedule = {
	segments: [
		{ kind: "run", process: "P1", start: 0, end: 4 },
		{ kind: "idle", start: 4, end: 6 },
		{ kind: "run", process: "P2", start: 6, end: 10 },
	],
	results: [
		{
			id: "P1",
			arrival: 0,
			burst: 4,
			start: 0,
			completion: 4,
			turnaround: 4,
			waiting: 0,
			response: 0,
		},
		{
			id: "P2",
			arrival: 1,
			burst: 4,
			start: 6,
			completion: 10,
			turnaround: 9,
			waiting: 5,
			response: 5,
		},
	],
};

const image = (
	overrides: Partial<GanttImage> & { schedule?: Schedule } = {},
): GanttImage => {
	const { schedule: rowSchedule = schedule, ...rest } = overrides;
	return {
		title: "Round Robin",
		time: 10,
		details: ["Q = 2"],
		rows: [{ label: "Round Robin", schedule: rowSchedule, details: [] }],
		...rest,
	};
};

const parse = (svg: string): Document =>
	new DOMParser().parseFromString(svg, "image/svg+xml");

const texts = (svg: string): string[] =>
	[...parse(svg).querySelectorAll("text")].map(
		(node) => node.textContent ?? "",
	);

describe("ganttSvg", () => {
	it("renders a well-formed banner-sized svg", () => {
		const svg = ganttSvg(image(), theme);
		const root = parse(svg).documentElement;

		expect(root.nodeName).toBe("svg");
		expect(root.getAttribute("width")).toBe("1200");
		expect(root.getAttribute("height")).toBe(String(imageHeight(image())));
		expect(parse(svg).querySelector("parsererror")).toBeNull();
	});

	it("shows the title and details with the current time", () => {
		const shown = texts(ganttSvg(image({ time: 7 }), theme));

		expect(shown).toContain("Round Robin");
		expect(shown).toContain("Q = 2 · T = 7");
	});

	it("shows the final metrics once every process is done", () => {
		const shown = texts(ganttSvg(image({ time: 10 }), theme));

		expect(shown).toEqual(
			expect.arrayContaining(["2 / 2", "2.50", "6.50", "80%"]),
		);
	});

	it("shows the metrics as they stand at the current time", () => {
		const shown = texts(ganttSvg(image({ time: 7 }), theme));

		expect(shown).toEqual(
			expect.arrayContaining(["1 / 2", "0.00", "4.00", "2.50", "71%"]),
		);
	});

	it("shows a dash for metrics with nothing to measure yet", () => {
		const shown = texts(ganttSvg(image({ time: 0 }), theme));

		expect(shown).toContain("0 / 2");
		expect(shown.filter((text) => text === "—")).toHaveLength(3);
	});

	it("escapes text so it cannot break the markup", () => {
		const svg = ganttSvg(image({ title: 'A & <B> "C"' }), theme);

		expect(parse(svg).querySelector("parsererror")).toBeNull();
		expect(texts(svg)).toContain('A & <B> "C"');
	});

	it("colours finished blocks with their process colour and labels them", () => {
		const svg = ganttSvg(image(), theme);
		const fills = [...parse(svg).querySelectorAll("rect")].map((rect) =>
			rect.getAttribute("fill"),
		);

		expect(fills).toContain("p1");
		expect(fills).toContain("p2");
		expect(texts(svg)).toEqual(expect.arrayContaining(["P1", "P2"]));
	});

	it("draws unreached blocks empty and unlabelled", () => {
		const svg = ganttSvg(image({ time: 2 }), theme);

		expect(texts(svg)).not.toContain("P2");
		expect(
			[...parse(svg).querySelectorAll("rect")].some(
				(rect) => rect.getAttribute("fill") === "p2",
			),
		).toBe(false);
	});

	it("fills the running block only up to the current time", () => {
		const rects = [
			...parse(ganttSvg(image({ time: 2 }), theme)).querySelectorAll("rect"),
		].filter((rect) => rect.getAttribute("fill") === "p1");
		const [wash, progress] = rects;

		expect(wash.getAttribute("fill-opacity")).toBe("0.22");
		expect(Number(progress.getAttribute("width"))).toBeLessThan(
			Number(wash.getAttribute("width")),
		);
	});

	it("shows the playhead only while the schedule is unfinished", () => {
		const accentRects = (time: number): number =>
			[
				...parse(ganttSvg(image({ time }), theme)).querySelectorAll("rect"),
			].filter((rect) => rect.getAttribute("fill") === "accent").length;

		expect(accentRects(5)).toBe(3);
		expect(accentRects(10)).toBe(1);
	});

	it("always labels the end of the axis", () => {
		expect(texts(ganttSvg(image({ time: 0 }), theme))).toContain("10");
	});

	it("drops crowded axis labels and labels on narrow blocks", () => {
		const crowded: Schedule = {
			segments: Array.from({ length: 60 }, (_, index) => ({
				kind: "run" as const,
				process: `P${(index % 10) + 1}`,
				start: index,
				end: index + 1,
			})),
			results: [],
		};
		const shown = texts(
			ganttSvg(image({ schedule: crowded, time: 60 }), theme),
		);
		const numbers = shown.filter((text) => /^\d+$/.test(text));

		expect(numbers.length).toBeLessThan(61);
		expect(numbers.at(-1)).toBe("60");
		expect(shown.filter((text) => /^P\d+$/.test(text))).toHaveLength(0);
	});
});

describe("ganttSvg with several rows", () => {
	const short: Schedule = {
		segments: [{ kind: "run", process: "P1", start: 0, end: 5 }],
		results: [
			{
				id: "P1",
				arrival: 0,
				burst: 5,
				start: 0,
				completion: 5,
				turnaround: 5,
				waiting: 0,
				response: 0,
			},
		],
	};
	const compared = (time: number): GanttImage => ({
		title: "Compare",
		time,
		details: [],
		rows: [
			{ label: "FCFS", schedule, details: [] },
			{ label: "RR", schedule: short, details: ["Q = 2"] },
		],
	});

	it("stacks one labelled lane per row", () => {
		const svg = ganttSvg(compared(10), theme);
		const shown = texts(svg);

		expect(shown).toContain("Compare");
		expect(shown.some((text) => text.startsWith("FCFS"))).toBe(true);
		expect(shown.some((text) => text.startsWith("RR Q = 2"))).toBe(true);
		expect(parse(svg).documentElement.getAttribute("height")).toBe(
			String(imageHeight(compared(10))),
		);
	});

	it("draws every row on one shared time scale", () => {
		const rects = [
			...parse(ganttSvg(compared(10), theme)).querySelectorAll("rect"),
		].filter((rect) => rect.getAttribute("fill") === "p1");
		const [fcfsBlock, rrBlock] = rects;

		expect(fcfsBlock.getAttribute("width")).not.toBe(
			rrBlock.getAttribute("width"),
		);
		expect(Number(rrBlock.getAttribute("width"))).toBeGreaterThan(
			Number(fcfsBlock.getAttribute("width")),
		);
	});

	it("puts each row's metrics on its heading line", () => {
		const shown = texts(ganttSvg(compared(10), theme));

		expect(shown).toContain(
			"DONE 1 / 1 · WAITING 0.00 · TURNAROUND 5.00 · RESPONSE 0.00 · CPU UTILIZATION 100%",
		);
	});
});

describe("ganttDetails", () => {
	it("lists the priority mode and the quantum when given", () => {
		expect(ganttDetails({})).toEqual([]);
		expect(ganttDetails({ quantum: 2 })).toEqual(["Q = 2"]);
		expect(ganttDetails({ preemptive: false })).toEqual(["Non-preemptive"]);
		expect(ganttDetails({ preemptive: true })).toEqual(["Preemptive"]);
	});
});
