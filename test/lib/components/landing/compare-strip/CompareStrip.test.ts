import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import CompareStrip from "#lib/components/landing/compare-strip/CompareStrip.svelte";

describe("CompareStrip", () => {
	it("links to the comparison tool", () => {
		render(CompareStrip);

		expect(
			screen.getByRole("link", { name: /^Compare algorithms/ }),
		).toHaveAttribute("href", "/compare");
	});
});
