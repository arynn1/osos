import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Hero from "#lib/components/landing/hero/Hero.svelte";

describe("Hero", () => {
	it("is a region named by its headline", () => {
		render(Hero);

		const heading = screen.getByRole("heading", { level: 1 });
		expect(heading).toHaveTextContent("Every tick. Explained.");
		expect(
			screen.getByRole("region", { name: "Every tick. Explained." }),
		).toContainElement(heading);
	});
});
