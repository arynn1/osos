import { fireEvent, render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Simulator from "#lib/components/algorithm/sjf/Simulator.svelte";

describe("SJF Simulator", () => {
	it("renders the sample workload and non-preemptive schedule", async () => {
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
	});
});
