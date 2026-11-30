import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import NotFound from "#lib/components/site/NotFound.svelte";

describe("NotFound", () => {
	it("shows the 404 state with one way back home", () => {
		render(NotFound, { props: { status: 404 } });

		expect(screen.getByText("404")).toBeInTheDocument();
		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			"Page not found.",
		);
		expect(screen.getAllByRole("link")).toHaveLength(1);
		expect(screen.getByRole("link", { name: "Go back home" })).toHaveAttribute(
			"href",
			"/",
		);
	});

	it("reads as a failure for other errors", () => {
		render(NotFound, { props: { status: 500 } });

		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			"Something went wrong.",
		);
	});
});
