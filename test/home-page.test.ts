import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import HomePage from "../src/routes/+page.svelte";

describe("home page", () => {
	it("leads with the hero headline", () => {
		render(HomePage);

		expect(
			screen.getByRole("heading", { level: 1, name: "Every tick. Explained." }),
		).toBeInTheDocument();
	});

	it("provides the section the header links to", () => {
		const { container } = render(HomePage);

		expect(container.querySelector("#algorithms")).toBeInTheDocument();
	});

	it("links to the comparison tool", () => {
		render(HomePage);

		expect(
			screen.getByRole("link", { name: /^Compare algorithms/ }),
		).toHaveAttribute("href", "/compare");
	});
});
