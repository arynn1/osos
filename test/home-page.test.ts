import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import HomePage from "../src/routes/+page.svelte";

describe("home page", () => {
	it("renders the main heading", () => {
		render(HomePage);

		expect(
			screen.getByRole("heading", {
				level: 1,
				name: "OS Scheduling Algorithms",
			}),
		).toBeVisible();
	});
});
