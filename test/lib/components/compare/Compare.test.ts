import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Compare from "#lib/components/compare/Compare.svelte";

const resultsRow = (shortName: string): HTMLElement => {
	const table = screen.getByRole("table", { name: "Algorithm comparison" });
	const row = within(table)
		.getByRole("rowheader", { name: shortName })
		.closest("tr");
	if (!row) throw new Error(`missing row for ${shortName}`);
	return row;
};

const openWorkload = () =>
	fireEvent.click(screen.getByRole("button", { name: /^Customize processes/ }));

const selectAll = () =>
	fireEvent.click(screen.getByRole("button", { name: "Select all" }));

describe("Compare", () => {
	it("keeps the process editor collapsed until opened", async () => {
		render(Compare);

		expect(
			screen.queryByRole("spinbutton", { name: /^Burst time for/ }),
		).not.toBeInTheDocument();

		await openWorkload();

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);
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
		await openWorkload();

		await fireEvent.keyDown(
			screen.getByRole("spinbutton", { name: "Burst time for P1" }),
			{ key: "ArrowUp" },
		);

		expect(
			within(resultsRow("FCFS")).getAllByRole("cell")[0],
		).not.toHaveTextContent("7.40");
	});

	it("adds and removes processes, capped at 8", async () => {
		render(Compare);
		await openWorkload();

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);

		const add = screen.getByRole("button", { name: "Add process" });
		for (let i = 0; i < 3; i++) await fireEvent.click(add);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(8);
		expect(add).toBeDisabled();

		await fireEvent.click(screen.getByRole("button", { name: "Remove P1" }));

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(7);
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
		render(Compare);
		await fireEvent.click(screen.getByRole("button", { name: "FCFS" }));
		await fireEvent.click(screen.getByRole("button", { name: "SJF" }));

		// "FCFS"/"SJF" each now render 3 times (chip, results row, timeline
		// label); an untouched algorithm stays at 1 (its chip only).
		expect(screen.getAllByText("FCFS")).toHaveLength(3);
		expect(screen.getAllByText("SJF")).toHaveLength(3);
		expect(screen.getAllByText("SRTF")).toHaveLength(1);
		expect(
			screen.getByRole("button", { name: /^(Play|Pause)$/ }),
		).toBeInTheDocument();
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
});
