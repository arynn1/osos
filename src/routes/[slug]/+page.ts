import { error } from "@sveltejs/kit";
import { ALGORITHMS, findAlgorithm } from "#lib/algorithms/registry.ts";
import type { EntryGenerator, PageLoad } from "./$types";

export const entries: EntryGenerator = () =>
	ALGORITHMS.map(({ slug }) => ({ slug }));

export const load: PageLoad = ({ params }) => {
	const algorithm = findAlgorithm(params.slug);
	if (!algorithm) error(404, "Unknown algorithm");
	return { algorithm };
};
