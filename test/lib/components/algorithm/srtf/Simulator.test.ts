import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Simulator from "#lib/components/algorithm/srtf/Simulator.svelte";

const cell = (id: string, column: string): HTMLElement => {
	const table = screen.getByRole("table", { name: "Processes" });
	const columns = within(table)
		.getAllByRole("columnheader")
		.map((header) => header.textContent?.trim());
	const row = within(table)
		.getByRole("rowheader", { name: new RegExp(`^${id}\\b`) })
		.closest("tr");
	const target = row?.children[columns.indexOf(column)];
	if (!(target instanceof HTMLElement))
		throw new Error(`missing ${column} for ${id}`);
	return target;
};

describe("SRTF Simulator", () => {
	it("renders the sample workload and computes preemptive results", async () => {
		render(Simulator);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});

		expect(cell("P1", "Completion")).toHaveTextContent("14");
		expect(cell("P2", "Completion")).toHaveTextContent("5");
		expect(cell("P3", "Completion")).toHaveTextContent("3");
	});

	it("recomputes when a burst time changes", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});
		await fireEvent.keyDown(
			screen.getByRole("spinbutton", { name: "Burst time for P3" }),
			{ key: "End" },
		);

		expect(cell("P3", "Completion")).not.toHaveTextContent("3");
	});

	it("shows response time apart from waiting time once a process is preempted", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});

		expect(cell("P1", "Waiting")).toHaveTextContent("9");
		expect(cell("P1", "Response")).toHaveTextContent("0");
		expect(cell("P5", "Response")).toHaveTextContent("3");
		const averages = screen.getByRole("row", { name: /^Average/ });
		expect(within(averages).getAllByRole("cell").at(-2)).toHaveTextContent(
			"1.00",
		);
	});
});
