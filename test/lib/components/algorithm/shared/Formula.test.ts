import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Formula from "#lib/components/algorithm/shared/Formula.svelte";

const setup = () => {
	render(Formula, {
		props: { term: "Waiting", formula: "Turnaround − Burst" },
	});
	return {
		trigger: screen.getByRole("button", { name: "Formula" }),
		tooltip: () => screen.queryByRole("tooltip"),
	};
};

describe("Formula", () => {
	it("describes its trigger with the formula", () => {
		const { trigger } = setup();

		expect(trigger).toHaveAccessibleDescription("Waiting = Turnaround − Burst");
	});

	it("shows the formula on focus and hides it on blur", async () => {
		const { trigger, tooltip } = setup();

		await fireEvent.focus(trigger);
		expect(tooltip()).toBeVisible();

		await fireEvent.blur(trigger);
		expect(tooltip()).toBeNull();
	});

	it("opens on a tap and closes on Escape", async () => {
		const { trigger, tooltip } = setup();

		await fireEvent.click(trigger);
		expect(tooltip()).toBeVisible();

		await fireEvent.keyDown(window, { key: "Escape" });
		expect(tooltip()).toBeNull();
	});

	it("opens while the mouse is over the surrounding header", async () => {
		const { trigger, tooltip } = setup();
		const header = trigger.parentElement;
		if (!header) throw new Error("missing header");

		await fireEvent.pointerEnter(header, { pointerType: "mouse" });
		expect(tooltip()).toBeVisible();

		await fireEvent.pointerLeave(header, { pointerType: "mouse" });
		expect(tooltip()).toBeNull();
	});
});
