import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import ComparePage from "../../src/routes/compare/+page.svelte";

describe("compare page", () => {
	it("renders the comparison tool as its own page", () => {
		render(ComparePage);

		expect(
			screen.getByRole("heading", {
				level: 1,
				name: "One workload, five answers.",
			}),
		).toBeInTheDocument();
		expect(
			screen.getByRole("group", { name: "Algorithms to compare" }),
		).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Back" })).toHaveAttribute(
			"href",
			"/#algorithms",
		);
	});
});
