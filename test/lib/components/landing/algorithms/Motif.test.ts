import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import Motif from "#lib/components/landing/algorithms/Motif.svelte";
import { MOTIFS } from "#lib/components/landing/algorithms/motifs.ts";

describe("Motif", () => {
	it("exists for every algorithm", () => {
		expect(Object.keys(MOTIFS).toSorted()).toEqual(
			ALGORITHMS.map(({ slug }) => slug).toSorted(),
		);
	});

	it("describes who is running and who is waiting", () => {
		render(Motif, { props: { motif: MOTIFS.fcfs } });

		expect(
			screen.getByRole("img", {
				name: "P1 on the CPU; P2, P3, P4, P5 waiting",
			}),
		).toBeInTheDocument();
	});

	it("places the next process beside the CPU", () => {
		const { container } = render(Motif, { props: { motif: MOTIFS.fcfs } });
		const queued = [...container.querySelectorAll<HTMLElement>(".queued")];

		expect(queued.map((chip) => chip.style.gridColumn)).toEqual([
			"4",
			"3",
			"2",
			"1",
		]);
	});
});
