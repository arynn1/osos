import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import Button from "#lib/components/ui/Button.svelte";

const children = createRawSnippet(() => ({ render: () => "<span>Run</span>" }));

describe("Button", () => {
	it("renders a non-submitting outline button by default", () => {
		render(Button, { props: { children } });

		const button = screen.getByRole("button", { name: "Run" });
		expect(button).toHaveAttribute("type", "button");
		expect(button).toHaveAttribute("data-variant", "outline");
	});

	it("renders a link when given an href", () => {
		render(Button, { props: { children, href: "/fcfs", variant: "primary" } });

		const link = screen.getByRole("link", { name: "Run" });
		expect(link).toHaveAttribute("href", "/fcfs");
		expect(link).toHaveAttribute("data-variant", "primary");
	});
});
