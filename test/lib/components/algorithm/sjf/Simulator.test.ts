import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Simulator from "#lib/components/algorithm/sjf/Simulator.svelte";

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

describe("SJF Simulator", () => {
	it("runs the sample workload non-preemptively and orders the ready queue", async () => {
		render(Simulator);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "5" },
		});

		expect(
			within(screen.getByRole("region", { name: "CPU" })).getByText("P3"),
		).toBeInTheDocument();
		expect(
			within(screen.getByRole("region", { name: "Ready queue" }))
				.getAllByRole("listitem")
				.map((item) => item.textContent?.match(/P\d/)?.[0]),
		).toEqual(["P4", "P2", "P5"]);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});

		expect(cell("P2", "Completion")).toHaveTextContent("11");
		expect(cell("P5", "Waiting")).toHaveTextContent("7");
	});
});
