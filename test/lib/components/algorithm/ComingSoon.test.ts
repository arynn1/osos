import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import { findAlgorithm } from "#lib/algorithms/registry.ts";
import ComingSoon from "#lib/components/algorithm/ComingSoon.svelte";

const sjf = findAlgorithm("sjf");
if (!sjf) throw new Error("missing sjf");

describe("ComingSoon", () => {
	it("says the simulator is on its way", () => {
		render(ComingSoon, { props: { algorithm: sjf } });

		expect(
			screen.getByRole("region", {
				name: "The SJF simulator is on its way.",
			}),
		).toBeInTheDocument();
	});

	it("offers only a way back to the list", () => {
		render(ComingSoon, { props: { algorithm: sjf } });

		expect(screen.getAllByRole("link")).toHaveLength(1);
		expect(
			screen.getByRole("link", { name: "All algorithms" }),
		).toHaveAttribute("href", "/#algorithms");
	});
});
