import { describe, expect, it } from "vitest";
import { pageTitle, SITE_NAME } from "#lib/site/name.ts";

describe("pageTitle", () => {
	it("is just the site name on the home page", () => {
		expect(pageTitle()).toBe(SITE_NAME);
	});

	it("puts the page before the site name", () => {
		expect(pageTitle("FCFS")).toBe("FCFS · osos");
	});
});
