// The site's name, used by the navbar and every document title.

export const SITE_NAME = "osos";

export const pageTitle = (page?: string): string =>
	page ? `${page} · ${SITE_NAME}` : SITE_NAME;
