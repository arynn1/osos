import { render } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Aurora from "#lib/components/ui/aurora/Aurora.svelte";

describe("Aurora", () => {
	it("is decoration hidden from assistive tech", () => {
		const { container } = render(Aurora);

		expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
	});

	it("keeps the gradient fallback when WebGL is unavailable", () => {
		const { container } = render(Aurora);

		expect(container.firstElementChild).not.toHaveAttribute("data-live");
	});
});
