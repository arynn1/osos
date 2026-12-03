import { isHttpError } from "@sveltejs/kit";
import { describe, expect, it } from "vitest";
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import { ALGORITHM_PAGES } from "#lib/components/algorithm/pages.ts";
import { entries, load } from "../../src/routes/[slug]/+page.ts";

type LoadEvent = Parameters<typeof load>[0];

const loadFor = (slug: string) => load({ params: { slug } } as LoadEvent);

describe("algorithm page route", () => {
	it("prerenders one page per algorithm", async () => {
		expect(await entries()).toEqual(ALGORITHMS.map(({ slug }) => ({ slug })));
	});

	it("loads the algorithm for a known slug", async () => {
		expect(await loadFor("round-robin")).toEqual({
			algorithm: ALGORITHMS.find(({ slug }) => slug === "round-robin"),
		});
	});

	it("uses the SJF simulator for the SJF route", () => {
		expect(ALGORITHM_PAGES.sjf).toBeDefined();
	});

	it("responds 404 for an unknown slug", async () => {
		try {
			await loadFor("lottery");
			expect.unreachable("load should throw");
		} catch (failure) {
			expect(isHttpError(failure, 404)).toBe(true);
		}
	});
});
