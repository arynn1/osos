import { afterEach, describe, expect, it, vi } from "vitest";
import { printGantt } from "#lib/components/algorithm/shared/print-gantt.ts";

describe("printGantt", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		document.title = "";
	});

	it("marks the chart and titles the page while printing", async () => {
		document.title = "osos";
		const marks: boolean[] = [];
		let printedTitle: string | undefined;
		let printedFlag: string | undefined;
		vi.spyOn(window, "print").mockImplementation(() => {
			printedTitle = document.title;
			printedFlag = document.body.dataset.ganttPrint;
		});

		await printGantt("fcfs-gantt-2026-12-09_01-46-06.pdf", (isPrinting) =>
			marks.push(isPrinting),
		);

		expect(marks).toEqual([true]);
		expect(printedTitle).toBe("fcfs-gantt-2026-12-09_01-46-06");
		expect(printedFlag).toBe("");
	});

	it("restores the page after printing", async () => {
		document.title = "osos";
		const marks: boolean[] = [];
		vi.spyOn(window, "print").mockImplementation(() => {});

		await printGantt("fcfs-gantt.pdf", (isPrinting) => marks.push(isPrinting));
		window.dispatchEvent(new Event("afterprint"));

		expect(marks).toEqual([true, false]);
		expect(document.title).toBe("osos");
		expect(document.body.dataset.ganttPrint).toBeUndefined();
	});

	it("restores the page when printing fails", async () => {
		document.title = "osos";
		const marks: boolean[] = [];
		vi.spyOn(window, "print").mockImplementation(() => {
			throw new Error("blocked");
		});

		await expect(
			printGantt("fcfs-gantt.pdf", (isPrinting) => marks.push(isPrinting)),
		).rejects.toThrow("blocked");

		expect(marks).toEqual([true, false]);
		expect(document.title).toBe("osos");
		expect(document.body.dataset.ganttPrint).toBeUndefined();
	});
});
