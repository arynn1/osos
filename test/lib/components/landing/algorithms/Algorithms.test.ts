import { render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import Algorithms from "#lib/components/landing/algorithms/Algorithms.svelte";

describe("Algorithms", () => {
	it("is a region named by its headline", () => {
		render(Algorithms);

		expect(
			screen.getByRole("region", { name: "Five ways to share one CPU." }),
		).toHaveAttribute("id", "algorithms");
	});

	it("shows one cell per algorithm linking to its page", () => {
		render(Algorithms);

		expect(screen.getAllByRole("article")).toHaveLength(ALGORITHMS.length);

		for (const algorithm of ALGORITHMS) {
			const cell = screen.getByRole("article", { name: algorithm.name });
			expect(
				within(cell).getByRole("link", { name: algorithm.name }),
			).toHaveAttribute("href", `/${algorithm.slug}`);
		}
	});

	it("labels each cell with the modes its algorithm supports", () => {
		render(Algorithms);

		const modes = (name: string): string | null | undefined =>
			screen.getByRole("article", { name }).querySelector(".modes")
				?.textContent;

		expect(modes("Priority Scheduling")).toBe("Preemptive & Non-preemptive");
		expect(modes("Round Robin")).toBe("Preemptive");
		expect(modes("First Come, First Served")).toBe("Non-preemptive");
	});

	it("links to the comparison tool below the grid", () => {
		render(Algorithms);

		expect(
			screen.getByRole("link", { name: "Compare all five side by side" }),
		).toHaveAttribute("href", "/compare");
	});
});
