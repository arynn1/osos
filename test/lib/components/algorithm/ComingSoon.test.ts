import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import type { Algorithm } from "#lib/algorithms/types.ts";
import ComingSoon from "#lib/components/algorithm/ComingSoon.svelte";

const futureAlgorithm: Algorithm = {
	slug: "future-scheduler",
	name: "Future Scheduling",
	shortName: "Future",
	modes: ["non-preemptive"],
	tagline: "Coming soon.",
	summary: "A future scheduling algorithm.",
	preview: [],
};

describe("ComingSoon", () => {
	it("says the simulator is on its way", () => {
		render(ComingSoon, { props: { algorithm: futureAlgorithm } });

		expect(
			screen.getByRole("region", {
				name: "The Future simulator is on its way.",
			}),
		).toBeInTheDocument();
	});

	it("has no links", () => {
		render(ComingSoon, { props: { algorithm: futureAlgorithm } });

		expect(screen.queryAllByRole("link")).toHaveLength(0);
	});
});
