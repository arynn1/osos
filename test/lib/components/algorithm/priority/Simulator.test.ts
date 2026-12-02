import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Simulator from "#lib/components/algorithm/priority/Simulator.svelte";

describe("Priority Simulator", () => {
	it("renders the sample workload with preemptive scheduling switched off by default", () => {
		render(Simulator);

		expect(
			screen.getAllByRole("spinbutton", { name: /^Burst time for/ }),
		).toHaveLength(5);
		expect(
			screen.queryByRole("spinbutton", { name: "Time quantum" }),
		).not.toBeInTheDocument();

		const toggle = screen.getByRole("switch", {
			name: "Preemptive scheduling",
		});
		expect(toggle).toHaveAttribute("aria-checked", "false");
		expect(screen.getByText("Non-preemptive")).toBeInTheDocument();
	});

	it("toggles between non-preemptive and preemptive scheduling", async () => {
		render(Simulator);

		const toggle = screen.getByRole("switch", {
			name: "Preemptive scheduling",
		});

		await fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-checked", "true");
		expect(screen.getByText("Preemptive")).toBeInTheDocument();

		await fireEvent.click(toggle);
		expect(toggle).toHaveAttribute("aria-checked", "false");
		expect(screen.getByText("Non-preemptive")).toBeInTheDocument();
	});
});
