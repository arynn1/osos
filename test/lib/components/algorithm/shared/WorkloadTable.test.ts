import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import WorkloadTable from "#lib/components/algorithm/shared/WorkloadTable.svelte";
import type { Process, ProcessResult } from "#lib/scheduling/shared/types.ts";

const processes: Process[] = [
	{ id: "P1", arrival: 0, burst: 3 },
	{ id: "P2", arrival: 1, burst: 2 },
];

const results: ProcessResult[] = [
	{
		id: "P1",
		arrival: 0,
		burst: 3,
		start: 0,
		completion: 3,
		turnaround: 3,
		waiting: 0,
		response: 0,
	},
	{
		id: "P2",
		arrival: 1,
		burst: 2,
		start: 3,
		completion: 5,
		turnaround: 4,
		waiting: 2,
		response: 2,
	},
];

describe("WorkloadTable export", () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("exports the current timestamp before all processes finish", async () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 11, 9, 1, 46, 6));
		vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:results");
		let downloadedFilename: string | undefined;
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			downloadedFilename = this.download;
		});

		const props = {
			algorithm: "round-robin",
			processes,
			quantum: 2,
			results,
			statuses: new Map([
				["P1", "done"],
				["P2", "running"],
			]) as ReadonlyMap<string, "done" | "running">,
			time: 4,
			onChange: vi.fn(),
		};
		const { rerender } = render(WorkloadTable, { props });
		const exportButton = screen.getByRole("button", { name: "Export CSV" });

		expect(exportButton).toBeEnabled();

		await rerender({
			...props,
			statuses: new Map([
				["P1", "done"],
				["P2", "done"],
			]) as ReadonlyMap<string, "done">,
			time: 5,
		});
		expect(exportButton).toBeEnabled();

		await fireEvent.click(exportButton);

		expect(downloadedFilename).toBe(
			"round-robin-q2-results-2026-12-09_01-46-06.csv",
		);
	});

	it("exports visible process details without requiring a schedule", async () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 11, 9, 1, 46, 6));
		vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:processes");
		let downloadedFilename: string | undefined;
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			downloadedFilename = this.download;
		});

		render(WorkloadTable, {
			props: {
				algorithm: "comparison",
				processes,
				selectedAlgorithms: ["FCFS", "RR"],
				showPriority: true,
				showOutcome: false,
				time: 0,
				onChange: vi.fn(),
			},
		});

		const exportButton = screen.getByRole("button", { name: "Export CSV" });
		expect(exportButton).toBeEnabled();
		await fireEvent.click(exportButton);

		expect(downloadedFilename).toBe(
			"comparison-fcfs-rr-processes-2026-12-09_01-46-06.csv",
		);
	});

	it("disables process export when the workload is empty", () => {
		render(WorkloadTable, {
			props: {
				algorithm: "comparison",
				processes: [],
				showOutcome: false,
				time: 0,
				onChange: vi.fn(),
			},
		});

		expect(screen.getByRole("button", { name: "Export CSV" })).toBeDisabled();
	});
});
