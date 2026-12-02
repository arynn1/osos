import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import Intro from "#lib/components/algorithm/Intro.svelte";

const priority = ALGORITHMS.find(({ slug }) => slug === "priority");
if (!priority) throw new Error("missing priority");

describe("Intro", () => {
	it("leads with the algorithm name as the page heading", () => {
		render(Intro, { props: { algorithm: priority } });

		expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
			"Priority Scheduling",
		);
	});

	it("shows its modes and tagline", () => {
		render(Intro, { props: { algorithm: priority } });

		expect(screen.getByText("Preemptive & Non-preemptive")).toBeInTheDocument();
		expect(screen.getByText(priority.tagline)).toBeInTheDocument();
	});

	it("links back to the algorithms directory", () => {
		render(Intro, { props: { algorithm: priority } });

		expect(
			screen.getByRole("link", { name: "All algorithms" }),
		).toHaveAttribute("href", "/#algorithms");
	});
});
