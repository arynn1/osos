import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import Frame from "#lib/components/ui/Frame.svelte";

const children = createRawSnippet(() => ({ render: () => "<p>Inside</p>" }));

describe("Frame", () => {
	it("renders the requested element around its content", () => {
		render(Frame, {
			props: { as: "section", "aria-label": "Framed", children },
		});

		expect(screen.getByRole("region", { name: "Framed" })).toHaveTextContent(
			"Inside",
		);
	});
});
