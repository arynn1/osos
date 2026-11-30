import { render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import SiteHeader from "#lib/components/site/SiteHeader.svelte";

describe("SiteHeader", () => {
	it("links home, to the comparison and to the algorithms", () => {
		render(SiteHeader);

		const nav = screen.getByRole("navigation", { name: "Main" });
		expect(
			within(nav).getByRole("link", { name: /Scheduling/ }),
		).toHaveAttribute("href", "/");
		expect(
			within(nav).getByRole("link", { name: "Explore the algorithms" }),
		).toHaveAttribute("href", "/#algorithms");
		expect(within(nav).getByRole("link", { name: "Compare" })).toHaveAttribute(
			"href",
			"/#compare",
		);
	});
});
