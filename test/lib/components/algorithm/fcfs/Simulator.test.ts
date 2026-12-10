import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { tick } from "svelte";
import { describe, expect, it, vi } from "vitest";
import Simulator from "#lib/components/algorithm/fcfs/Simulator.svelte";
import { TICK_MS } from "#lib/components/algorithm/shared/playback.svelte.ts";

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

describe("Simulator", () => {
	it("starts paused at t = 0 with the sample workload", () => {
		render(Simulator);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);
		expect(screen.getByRole("slider", { name: "Time" })).toHaveValue("0");
		expect(
			within(screen.getByRole("region", { name: "CPU" })).getByText("P1"),
		).toBeInTheDocument();
	});

	it("shows final results once the clock reaches the end", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});

		expect(cell("P5", "Waiting")).toHaveTextContent("7");
	});

	it("moves processes from the ready queue onto the CPU in arrival order", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "5" },
		});

		expect(
			within(screen.getByRole("region", { name: "CPU" })).getByText("P2"),
		).toBeInTheDocument();
		expect(
			within(screen.getByRole("region", { name: "Ready queue" }))
				.getAllByRole("listitem")
				.map((item) => item.textContent?.match(/P\d/)?.[0]),
		).toEqual(["P3", "P4", "P5"]);
	});

	it("recomputes the schedule when a burst changes", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "14" },
		});
		await fireEvent.keyDown(
			screen.getByRole("spinbutton", { name: "Burst time for P1" }),
			{ key: "Home" },
		);

		expect(cell("P1", "Completion")).toHaveTextContent("1");
		expect(cell("P2", "Waiting")).toHaveTextContent("0");
	});

	it("adds and removes processes", async () => {
		render(Simulator);

		await fireEvent.click(screen.getByRole("button", { name: "Add process" }));
		expect(
			screen.getByRole("spinbutton", { name: "Burst time for P6" }),
		).toBeInTheDocument();

		await fireEvent.click(screen.getByRole("button", { name: "Remove P6" }));
		expect(
			screen.queryByRole("spinbutton", { name: "Burst time for P6" }),
		).not.toBeInTheDocument();
	});

	it("changes a burst from the keyboard within its range", async () => {
		render(Simulator);
		const burst = screen.getByRole("spinbutton", { name: "Burst time for P3" });
		const arrival = screen.getByRole("spinbutton", {
			name: "Arrival time for P1",
		});

		await fireEvent.keyDown(burst, { key: "ArrowUp" });
		await fireEvent.keyDown(arrival, { key: "ArrowDown" });

		expect(burst).toHaveAttribute("aria-valuenow", "2");
		expect(arrival).toHaveAttribute("aria-valuenow", "0");
	});

	it("walks through the schedule tick by tick", async () => {
		render(Simulator);

		await fireEvent.click(screen.getByRole("button", { name: "Next tick" }));
		await fireEvent.click(screen.getByRole("button", { name: "Next tick" }));
		await fireEvent.click(screen.getByRole("button", { name: "Next tick" }));

		expect(screen.getByRole("slider", { name: "Time" })).toHaveValue("3");
		expect(
			screen.getByText(/P1 keeps running \(3 of 5 ticks done\)/),
		).toBeInTheDocument();
		expect(cell("P2", "Completion")).toHaveTextContent("—");
		expect(screen.getAllByText("Running")).toHaveLength(1);
	});

	it("lists each process once, with its inputs beside its results", async () => {
		render(Simulator);

		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "8" },
		});

		const table = screen.getByRole("table", { name: "Processes" });
		expect(within(table).getAllByRole("rowheader")).toHaveLength(5);
		expect(cell("P2", "Start")).toHaveTextContent("5");
		expect(cell("P2", "Completion")).toHaveTextContent("8");
		expect(cell("P3", "Status")).toHaveTextContent("Running");
	});

	it("keeps playing continuously across ticks until paused", async () => {
		vi.useFakeTimers({
			toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
		});
		try {
			render(Simulator);

			await fireEvent.click(screen.getByRole("button", { name: "Play" }));
			await vi.advanceTimersByTimeAsync(TICK_MS * 3.5);
			await tick();

			const time = Number(
				(screen.getByRole("slider", { name: "Time" }) as HTMLInputElement)
					.value,
			);
			expect(time).toBeGreaterThan(3.4);
			expect(Number.isInteger(time)).toBe(false);
			expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
			expect(screen.getByRole("slider", { name: "Time" })).toHaveAttribute(
				"aria-valuetext",
				"t = 3 of 14",
			);
		} finally {
			vi.useRealTimers();
		}
	});

	it("exports the Gantt CSV at the current tick without moving the clock", async () => {
		vi.useFakeTimers({
			toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
		});
		let exported: Blob | undefined;
		vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
			if (blob instanceof Blob) exported = blob;
			return "blob:gantt";
		});
		vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
		try {
			render(Simulator, { props: { algorithm: "fcfs" } });
			const slider = screen.getByRole("slider", {
				name: "Time",
			}) as HTMLInputElement;

			await fireEvent.click(screen.getByRole("button", { name: "Play" }));
			await vi.advanceTimersByTimeAsync(TICK_MS * 3.6);
			await tick();
			const before = Number(slider.value);

			const timelineExport = screen
				.getAllByRole("button", { name: "Export CSV" })
				.find((button) => button.closest(".timeline-export"));
			if (!timelineExport) throw new Error("Missing timeline CSV export.");
			await fireEvent.click(timelineExport);

			expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
			expect(Number(slider.value)).toBe(before);
			expect(await exported?.text()).toMatch(/^Current time,3\n/);
		} finally {
			vi.useRealTimers();
			vi.restoreAllMocks();
		}
	});

	it("loads a scenario and rewinds the clock", async () => {
		render(Simulator);
		await fireEvent.input(screen.getByRole("slider", { name: "Time" }), {
			target: { value: "8" },
		});

		await fireEvent.click(screen.getByRole("combobox", { name: "Scenario" }));
		await fireEvent.click(
			screen.getByRole("option", { name: "Convoy effect" }),
		);

		const table = screen.getByRole("table", { name: "Processes" });
		expect(within(table).getAllByRole("rowheader")).toHaveLength(5);
		expect(screen.getByRole("slider", { name: "Time" })).toHaveAttribute(
			"aria-valuetext",
			"t = 0 of 18",
		);
		expect(
			screen.queryByRole("spinbutton", { name: /^Priority for/ }),
		).not.toBeInTheDocument();
	});

	it("gives a new process random arrival and burst values", async () => {
		vi.spyOn(Math, "random").mockReturnValue(0.5);
		try {
			render(Simulator);

			await fireEvent.click(
				screen.getByRole("button", { name: "Add process" }),
			);

			expect(
				screen.getByRole("spinbutton", { name: "Arrival time for P6" }),
			).toHaveAttribute("aria-valuenow", "5");
			expect(
				screen.getByRole("spinbutton", { name: "Burst time for P6" }),
			).toHaveAttribute("aria-valuenow", "6");
		} finally {
			vi.restoreAllMocks();
		}
	});
});
