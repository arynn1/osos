import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Simulator from "#lib/components/algorithm/round-robin/Simulator.svelte";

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

const seek = (time: string) =>
	fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
		target: { value: time },
	});

describe("Round Robin Simulator", () => {
	it("renders the sample workload and fills in results", async () => {
		render(Simulator);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);

		await seek("14");

		expect(cell("P1", "Completion")).toHaveTextContent("13");
		expect(cell("P3", "Completion")).toHaveTextContent("5");
	});

	it("recomputes the schedule when the quantum changes", async () => {
		render(Simulator);
		await seek("14");

		expect(cell("P1", "Completion")).toHaveTextContent("13");

		await fireEvent.keyDown(
			screen.getByRole("spinbutton", { name: "Time quantum" }),
			{ key: "ArrowUp" },
		);

		expect(cell("P1", "Completion")).not.toHaveTextContent("13");
	});

	it("shows the fcfs schedule once the quantum is set to 0", async () => {
		render(Simulator);

		const quantum = screen.getByRole("spinbutton", { name: "Time quantum" });
		await fireEvent.keyDown(quantum, { key: "Home" });
		expect(quantum).toHaveAttribute("aria-valuetext", "∞");

		await seek("14");

		expect(cell("P1", "Completion")).toHaveTextContent("5");
		expect(cell("P2", "Completion")).toHaveTextContent("8");
		expect(cell("P3", "Completion")).toHaveTextContent("9");
		expect(cell("P4", "Completion")).toHaveTextContent("11");
		expect(cell("P5", "Completion")).toHaveTextContent("14");
	});

	it("shows the real queue order at t = 4, not arrival order", async () => {
		render(Simulator);
		await seek("4");

		expect(
			within(screen.getByRole("region", { name: "Ready queue" }))
				.getAllByRole("listitem")
				.map((item) => item.textContent?.match(/P\d/)?.[0]),
		).toEqual(["P1", "P4", "P5", "P2"]);
	});
});
