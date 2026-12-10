import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sound } from "#lib/components/algorithm/shared/sound.svelte.ts";
import Compare from "#lib/components/compare/Compare.svelte";

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

const resultsRow = (shortName: string): HTMLElement => {
	const table = screen.getByRole("table", { name: "Algorithm comparison" });
	const row = within(table)
		.getByRole("rowheader", { name: shortName })
		.closest("tr");
	if (!row) throw new Error(`missing row for ${shortName}`);
	return row;
};

const selectAll = () =>
	fireEvent.click(screen.getByRole("button", { name: "Select all" }));

describe("Compare", () => {
	it("keeps the process editor open with no disclosure to find", () => {
		render(Compare);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);
		expect(
			screen.queryByRole("button", { name: /^Customize processes/ }),
		).not.toBeInTheDocument();
	});

	it("shows nothing selected and an empty state by default", () => {
		render(Compare);

		for (const chip of screen.getAllByRole("button", {
			name: /^(FCFS|SJF|SRTF|Priority|RR)$/,
		})) {
			expect(chip).toHaveAttribute("aria-pressed", "false");
		}
		expect(
			screen.getByText("Pick at least one algorithm above to compare."),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("table", { name: "Algorithm comparison" }),
		).not.toBeInTheDocument();
	});

	it("shows all five algorithms' averages once they're all selected", async () => {
		render(Compare);
		await selectAll();

		expect(
			within(resultsRow("FCFS")).getAllByRole("cell")[0],
		).toHaveTextContent("7.40");
		expect(within(resultsRow("RR")).getAllByRole("cell")[0]).toHaveTextContent(
			"8.60",
		);
	});

	it("recomputes round robin when the quantum changes", async () => {
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "RR" }));

		expect(within(resultsRow("RR")).getAllByRole("cell")[0]).toHaveTextContent(
			"8.60",
		);

		await fireEvent.keyDown(
			screen.getByRole("spinbutton", { name: "Round robin time quantum" }),
			{ key: "Home" },
		);

		expect(within(resultsRow("RR")).getAllByRole("cell")[0]).toHaveTextContent(
			"7.40",
		);
	});

	it("recomputes priority when the preemptive switch is toggled", async () => {
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "Priority" }));

		expect(
			within(resultsRow("Priority")).getAllByRole("cell")[0],
		).toHaveTextContent("7.60");

		await fireEvent.click(
			screen.getByRole("switch", { name: "Priority preemptive scheduling" }),
		);

		expect(
			within(resultsRow("Priority")).getAllByRole("cell")[0],
		).toHaveTextContent("7.00");
	});

	it("recomputes every algorithm when a process is edited", async () => {
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "FCFS" }));

		await fireEvent.keyDown(
			screen.getByRole("spinbutton", { name: "Burst time for P1" }),
			{ key: "ArrowUp" },
		);

		expect(
			within(resultsRow("FCFS")).getAllByRole("cell")[0],
		).not.toHaveTextContent("7.40");
	});

	it("adds and removes processes, capped at 10", async () => {
		render(Compare);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);

		const add = screen.getByRole("button", { name: "Add process" });
		for (let i = 0; i < 5; i++) await fireEvent.click(add);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(10);
		expect(add).toBeDisabled();

		await fireEvent.click(screen.getByRole("button", { name: "Remove P1" }));

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(9);
	});

	it("clears every selection and returns to the empty state", async () => {
		render(Compare);
		await selectAll();
		expect(
			screen.getByRole("table", { name: "Algorithm comparison" }),
		).toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "Clear" }));

		expect(
			screen.queryByRole("table", { name: "Algorithm comparison" }),
		).not.toBeInTheDocument();
		expect(
			screen.getByText("Pick at least one algorithm above to compare."),
		).toBeInTheDocument();
	});

	it("removes an algorithm's row as soon as it's deselected", async () => {
		render(Compare);
		await selectAll();
		expect(screen.getByRole("rowheader", { name: "RR" })).toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "RR" }));

		expect(
			screen.queryByRole("rowheader", { name: "RR" }),
		).not.toBeInTheDocument();
		expect(screen.getByRole("rowheader", { name: "FCFS" })).toBeInTheDocument();
	});

	it("only shows the quantum and preemptive controls for the selected algorithms", async () => {
		render(Compare);

		expect(
			screen.queryByRole("spinbutton", { name: "Round robin time quantum" }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("switch", { name: "Priority preemptive scheduling" }),
		).not.toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "RR" }));
		expect(
			screen.getByRole("spinbutton", { name: "Round robin time quantum" }),
		).toBeInTheDocument();
		expect(
			screen.queryByRole("switch", { name: "Priority preemptive scheduling" }),
		).not.toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "Priority" }));
		expect(
			screen.getByRole("switch", { name: "Priority preemptive scheduling" }),
		).toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "RR" }));
		expect(
			screen.queryByRole("spinbutton", { name: "Round robin time quantum" }),
		).not.toBeInTheDocument();
	});

	it("animates one timeline per selected algorithm", async () => {
		const { container } = render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "FCFS" }));
		await fireEvent.click(screen.getByRole("button", { name: "SJF" }));

		expect(container.querySelectorAll(".timeline-row figure")).toHaveLength(2);
		expect(
			screen.getAllByRole("button", { name: /^(Play|Pause)$/ }),
		).toHaveLength(1);
	});

	it("plays the first selected algorithm's cues as the clock steps forward", async () => {
		const play = vi.spyOn(sound, "play").mockImplementation(() => {});
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "RR" }));
		await fireEvent.click(screen.getByRole("button", { name: "SJF" }));

		await fireEvent.click(screen.getByRole("button", { name: "Next tick" }));
		await tick();

		expect(play).toHaveBeenCalledTimes(1);
		expect(play.mock.calls[0]?.[0]).not.toHaveLength(0);
	});

	it("reports how many algorithms are currently selected", async () => {
		render(Compare);

		expect(
			screen.getByText("Comparing 0 of 5 algorithms."),
		).toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "RR" }));

		expect(
			screen.getByText("Comparing 1 of 5 algorithms."),
		).toBeInTheDocument();

		await selectAll();

		expect(
			screen.getByText("Comparing 5 of 5 algorithms."),
		).toBeInTheDocument();
	});

	it("marks the lowest value in each results column", async () => {
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "FCFS" }));
		await fireEvent.click(screen.getByRole("button", { name: "SRTF" }));

		for (const cell of within(resultsRow("SRTF")).getAllByRole("cell")) {
			expect(cell).toHaveAttribute("data-best");
			expect(cell).toHaveTextContent(/^Lowest:/);
		}
		for (const cell of within(resultsRow("FCFS")).getAllByRole("cell")) {
			expect(cell).not.toHaveAttribute("data-best");
		}
	});

	it("marks no winner when only one algorithm is selected", async () => {
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "FCFS" }));

		for (const cell of within(resultsRow("FCFS")).getAllByRole("cell")) {
			expect(cell).not.toHaveAttribute("data-best");
		}
	});

	it("exports the selected timeline like the simulator pages", async () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 11, 9, 1, 46, 6));
		let exportedBlob: Blob | undefined;
		vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
			if (blob instanceof Blob) exportedBlob = blob;
			return "blob:gantt";
		});
		let downloadedFilename: string | undefined;
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			downloadedFilename = this.download;
		});

		render(Compare);
		const processExport = screen
			.getAllByRole("button", { name: "Export CSV" })
			.find((button) => button.closest(".footer-actions"));
		if (!processExport) throw new Error("Missing process details CSV export.");
		expect(processExport).toBeDisabled();

		await fireEvent.click(screen.getByRole("button", { name: "FCFS" }));
		expect(processExport).toBeEnabled();

		expect(screen.getAllByRole("button", { name: "Export CSV" })).toHaveLength(
			2,
		);
		expect(screen.getAllByRole("button", { name: "Export PDF" })).toHaveLength(
			1,
		);

		await fireEvent.click(processExport);
		expect(downloadedFilename).toBe(
			"comparison-fcfs-processes-2026-12-09_01-46-06.csv",
		);
		if (!exportedBlob) throw new Error("Missing process details CSV data.");
		expect(await exportedBlob.text()).toContain("Average,FCFS");

		const timelineExport = screen
			.getAllByRole("button", { name: "Export CSV" })
			.find((button) => button.closest(".timeline-chart"));
		if (!timelineExport) throw new Error("Missing timeline CSV export.");
		await fireEvent.click(timelineExport);

		expect(downloadedFilename).toBe("fcfs-gantt-2026-12-09_01-46-06.csv");
		vi.useRealTimers();
	});

	it("loads a scenario into every selected algorithm and rewinds the clock", async () => {
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "FCFS" }));
		await fireEvent.click(screen.getByRole("button", { name: "SRTF" }));
		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "6" },
		});

		await fireEvent.click(screen.getByRole("combobox", { name: "Scenario" }));
		await fireEvent.click(
			screen.getByRole("option", { name: "Convoy effect" }),
		);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);
		expect(
			within(resultsRow("FCFS")).getAllByRole("cell")[1],
		).toHaveTextContent("10.40");
		expect(
			within(resultsRow("SRTF")).getAllByRole("cell")[1],
		).toHaveTextContent("2.20");
		expect(screen.getByRole("slider", { name: "Time" })).toHaveAttribute(
			"aria-valuetext",
			"t = 0 of 18",
		);
	});
});
