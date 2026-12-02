import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import Switch from "#lib/components/algorithm/shared/Switch.svelte";

const setup = (checked = false) => {
	const onChange = vi.fn();
	render(Switch, {
		props: { checked, label: "Preemptive scheduling", onChange },
	});
	return {
		onChange,
		toggle: screen.getByRole("switch", { name: "Preemptive scheduling" }),
	};
};

describe("Switch", () => {
	it("reflects the checked state via aria-checked", () => {
		const { toggle } = setup(false);
		expect(toggle).toHaveAttribute("aria-checked", "false");
	});

	it("toggles to true when clicked while unchecked", async () => {
		const { onChange, toggle } = setup(false);

		await fireEvent.click(toggle);

		expect(onChange).toHaveBeenCalledWith(true);
	});

	it("toggles to false when clicked while checked", async () => {
		const { onChange, toggle } = setup(true);

		expect(toggle).toHaveAttribute("aria-checked", "true");
		await fireEvent.click(toggle);

		expect(onChange).toHaveBeenCalledWith(false);
	});
});
