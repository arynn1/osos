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

	it("shows all five algorithms with the sample workload's averages", () => {
		render(Compare);

		expect(
			within(resultsRow("FCFS")).getAllByRole("cell")[0],
		).toHaveTextContent("7.40");
		expect(within(resultsRow("RR")).getAllByRole("cell")[0]).toHaveTextContent(
			"8.60",
		);
	});

	it("recomputes round robin when the quantum changes", async () => {
		render(Compare);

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

	it("reports how many algorithms are currently selected", async () => {
		render(Compare);

		expect(
			screen.getByText("Comparing 5 of 5 algorithms."),
		).toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "RR" }));

		expect(
			screen.getByText("Comparing 4 of 5 algorithms."),
		).toBeInTheDocument();
	});
});
