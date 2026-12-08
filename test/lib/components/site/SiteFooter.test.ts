import { render, screen, within } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ALGORITHMS } from "#lib/algorithms/registry.ts";
import SiteFooter from "#lib/components/site/SiteFooter.svelte";

const githubUser = {
	login: "gian-gg",
	type: "User",
	avatar_url: "https://avatars.githubusercontent.com/u/80165986?v=4",
	html_url: "https://github.com/gian-gg",
};

const respondWith = (payload: unknown, status = 200): void => {
	vi.stubGlobal(
		"fetch",
		vi.fn(async () =>
			status === 200 ? Response.json(payload) : new Response(null, { status }),
		),
	);
};

beforeEach(() => {
	respondWith([]);
});

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	sessionStorage.clear();
});

describe("SiteFooter", () => {
	it("is the page footer with its closing headline", () => {
		render(SiteFooter);

		expect(screen.getByRole("contentinfo")).toContainElement(
			screen.getByRole("heading", { level: 2, name: "Time, well shared." }),
		);
	});

	it("links to every algorithm, compare and back to the top", () => {
		render(SiteFooter);

		const nav = screen.getByRole("navigation", { name: "Algorithms" });
		for (const algorithm of ALGORITHMS) {
			expect(
				within(nav).getByRole("link", { name: algorithm.shortName }),
			).toHaveAttribute("href", `/${algorithm.slug}`);
		}
		expect(within(nav).getByRole("link", { name: "Compare" })).toHaveAttribute(
			"href",
			"/compare",
		);
		expect(
			within(nav).getByRole("link", { name: "Back to top" }),
		).toHaveAttribute("href", "#top");
	});

	it("links to the repository", () => {
		render(SiteFooter);

		expect(screen.getByRole("link", { name: /arynn1\/osos/ })).toHaveAttribute(
			"href",
			"https://github.com/arynn1/osos",
		);
	});

	it("loads each contributor's avatar as a link to their profile", async () => {
		respondWith([githubUser]);
		render(SiteFooter);

		const list = await screen.findByRole("list", { name: "Contributors" });
		expect(within(list).getByRole("link", { name: "gian-gg" })).toHaveAttribute(
			"href",
			"https://github.com/gian-gg",
		);
	});

	it("leaves the stack out when GitHub cannot be reached", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		respondWith(null, 503);
		render(SiteFooter);

		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(
			screen.queryByRole("list", { name: "Contributors" }),
		).not.toBeInTheDocument();
	});
});
