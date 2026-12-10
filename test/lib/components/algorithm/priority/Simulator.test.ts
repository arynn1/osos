import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import Simulator from "#lib/components/algorithm/priority/Simulator.svelte";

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

describe("Priority Simulator", () => {
	it("renders the sample workload with priority scrubbers and preemptive switched off", () => {
		render(Simulator);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);
		expect(
			screen.getAllByRole("spinbutton", { name: /^Priority for/ }),
		).toHaveLength(5);

		const toggle = screen.getByRole("switch", {
			name: "Preemptive scheduling",
		});
		expect(toggle).toHaveAttribute("aria-checked", "false");
		expect(screen.getByText("Non-preemptive")).toBeInTheDocument();
	});

	it("recomputes the schedule when toggling between non-preemptive and preemptive modes", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});
		expect(cell("P1", "Completion")).toHaveTextContent("5");
		expect(cell("P2", "Completion")).toHaveTextContent("8");

		const toggle = screen.getByRole("switch", {
			name: "Preemptive scheduling",
		});
		await fireEvent.click(toggle);

		expect(toggle).toHaveAttribute("aria-checked", "true");
		expect(screen.getByText("Preemptive")).toBeInTheDocument();
		expect(cell("P1", "Completion")).toHaveTextContent("10");
		expect(cell("P2", "Completion")).toHaveTextContent("4");
	});

	it("orders the ready queue by priority and recomputes when a priority changes", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "4" },
		});

		expect(
			within(screen.getByRole("region", { name: "Ready queue" }))
				.getAllByRole("listitem")
				.map((item) => item.textContent?.match(/P\d/)?.[0]),
		).toEqual(["P2", "P4", "P3", "P5"]);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});
		await fireEvent.keyDown(
			screen.getByRole("spinbutton", { name: "Priority for P3" }),
			{ key: "Home" },
		);

		expect(cell("P3", "Start")).toHaveTextContent("8");
		expect(cell("P3", "Completion")).toHaveTextContent("9");
	});

	it("loads a scenario with its priorities", async () => {
		render(Simulator);

		await fireEvent.click(screen.getByRole("combobox", { name: "Scenario" }));
		await fireEvent.click(screen.getByRole("option", { name: "Starvation" }));
		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "16" },
		});

		expect(
			screen.getByRole("spinbutton", { name: "Priority for P2" }),
		).toHaveAttribute("aria-valuenow", "20");
		expect(cell("P2", "Waiting")).toHaveTextContent("12");
	});

	it("gives a new process a random priority", async () => {
		vi.spyOn(Math, "random").mockReturnValue(0.5);
		try {
			render(Simulator);

			await fireEvent.click(
				screen.getByRole("button", { name: "Add process" }),
			);

			expect(
				screen.getByRole("spinbutton", { name: "Priority for P6" }),
			).toHaveAttribute("aria-valuenow", "3");
		} finally {
			vi.restoreAllMocks();
		}
	});
});
