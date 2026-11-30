// The project's GitHub repository and its contributors.

export const REPOSITORY = {
	slug: "arynn1/osos",
	url: "https://github.com/arynn1/osos",
	contributorsApi: "https://api.github.com/repos/arynn1/osos/contributors",
} as const;

export interface Contributor {
	login: string;
	avatar: string;
	profile: string;
}

const AVATAR_SIZE = 48;

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null;

function toContributor(entry: unknown): Contributor | null {
	if (!isRecord(entry) || entry.type !== "User") return null;
	const { login, avatar_url: avatar, html_url: profile } = entry;
	if (
		typeof login !== "string" ||
		typeof avatar !== "string" ||
		typeof profile !== "string"
	) {
		return null;
	}
	const sized = new URL(avatar);
	sized.searchParams.set("s", String(AVATAR_SIZE));
	return { login, avatar: sized.toString(), profile };
}

export function parseContributors(payload: unknown): Contributor[] {
	if (!Array.isArray(payload)) return [];
	return payload.flatMap((entry) => {
		const contributor = toContributor(entry);
		return contributor ? [contributor] : [];
	});
}

export async function fetchContributors(
	fetcher: typeof fetch,
): Promise<Contributor[] | null> {
	try {
		const response = await fetcher(REPOSITORY.contributorsApi, {
			headers: { Accept: "application/vnd.github+json" },
		});
		if (!response.ok) {
			console.warn(
				`Could not load contributors: GitHub answered ${response.status}`,
			);
			return null;
		}
		return parseContributors(await response.json());
	} catch (failure) {
		console.warn("Could not load contributors:", failure);
		return null;
	}
}

const CACHE_KEY = `contributors:${REPOSITORY.slug}`;
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry {
	savedAt: number;
	contributors: Contributor[];
}

function readCache(
	storage: Storage | undefined,
	now: number,
): Contributor[] | null {
	try {
		const raw = storage?.getItem(CACHE_KEY);
		if (!raw) return null;
		const entry: unknown = JSON.parse(raw);
		if (!isRecord(entry) || typeof entry.savedAt !== "number") return null;
		if (now - entry.savedAt > CACHE_TTL_MS) return null;
		return Array.isArray(entry.contributors)
			? entry.contributors.filter(
					(item): item is Contributor =>
						isRecord(item) &&
						typeof item.login === "string" &&
						typeof item.avatar === "string" &&
						typeof item.profile === "string",
				)
			: null;
	} catch {
		return null;
	}
}

function writeCache(storage: Storage | undefined, entry: CacheEntry): void {
	try {
		storage?.setItem(CACHE_KEY, JSON.stringify(entry));
	} catch {
		// Storage is optional.
	}
}

export async function loadContributors(
	fetcher: typeof fetch,
	storage?: Storage,
	now: number = Date.now(),
): Promise<Contributor[]> {
	const cached = readCache(storage, now);
	if (cached) return cached;
	const fresh = await fetchContributors(fetcher);
	if (!fresh) return [];
	writeCache(storage, { savedAt: now, contributors: fresh });
	return fresh;
}
