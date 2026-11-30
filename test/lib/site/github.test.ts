import { afterEach, describe, expect, it, vi } from "vitest";
import {
	fetchContributors,
	loadContributors,
	parseContributors,
	REPOSITORY,
} from "#lib/site/github.ts";

const user = {
	login: "gian-gg",
	type: "User",
	avatar_url: "https://avatars.githubusercontent.com/u/80165986?v=4",
	html_url: "https://github.com/gian-gg",
};

afterEach(() => {
	vi.restoreAllMocks();
	sessionStorage.clear();
});

describe("parseContributors", () => {
	it("keeps people with a sized avatar and profile link", () => {
		expect(parseContributors([user])).toEqual([
			{
				login: "gian-gg",
				avatar: "https://avatars.githubusercontent.com/u/80165986?v=4&s=48",
				profile: "https://github.com/gian-gg",
			},
		]);
	});

	it("drops bots and malformed entries", () => {
		expect(
			parseContributors([
				{ ...user, login: "dependabot[bot]", type: "Bot" },
				{ ...user, login: 42 },
				null,
			]),
		).toEqual([]);
	});

	it("returns nothing for a payload that is not a list", () => {
		expect(parseContributors({ message: "Not Found" })).toEqual([]);
	});
});

describe("fetchContributors", () => {
	it("asks GitHub for the repository's contributors", async () => {
		const fetcher = vi.fn(async () => Response.json([user]));

		const contributors = await fetchContributors(fetcher);

		expect(fetcher).toHaveBeenCalledWith(
			REPOSITORY.contributorsApi,
			expect.anything(),
		);
		expect(contributors?.map(({ login }) => login)).toEqual(["gian-gg"]);
	});

	it("reports no list when GitHub refuses", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		const fetcher = vi.fn(async () => new Response(null, { status: 403 }));

		expect(await fetchContributors(fetcher)).toBeNull();
	});

	it("reports no list when the network fails", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		const fetcher = vi.fn(async () => {
			throw new TypeError("offline");
		});

		expect(await fetchContributors(fetcher)).toBeNull();
	});
});

describe("loadContributors", () => {
	const NOW = 1_000_000;

	it("fetches once, then serves the cached list", async () => {
		const fetcher = vi.fn(async () => Response.json([user]));

		await loadContributors(fetcher, sessionStorage, NOW);
		const again = await loadContributors(fetcher, sessionStorage, NOW + 1000);

		expect(fetcher).toHaveBeenCalledTimes(1);
		expect(again.map(({ login }) => login)).toEqual(["gian-gg"]);
	});

	it("refetches once the cached list is stale", async () => {
		const fetcher = vi.fn(async () => Response.json([user]));

		await loadContributors(fetcher, sessionStorage, NOW);
		await loadContributors(fetcher, sessionStorage, NOW + 11 * 60 * 1000);

		expect(fetcher).toHaveBeenCalledTimes(2);
	});

	it("does not cache a failed request", async () => {
		vi.spyOn(console, "warn").mockImplementation(() => {});
		const failing = vi.fn(async () => new Response(null, { status: 403 }));
		const working = vi.fn(async () => Response.json([user]));

		expect(await loadContributors(failing, sessionStorage, NOW)).toEqual([]);
		expect(await loadContributors(working, sessionStorage, NOW)).toHaveLength(
			1,
		);
	});

	it("still loads when storage is unavailable", async () => {
		const fetcher = vi.fn(async () => Response.json([user]));
		const blocked = {
			getItem: () => {
				throw new DOMException("blocked");
			},
			setItem: () => {
				throw new DOMException("blocked");
			},
		} as unknown as Storage;

		expect(await loadContributors(fetcher, blocked, NOW)).toHaveLength(1);
	});
});
