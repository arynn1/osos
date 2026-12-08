import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import Select from "#lib/components/ui/Select.svelte";

const OPTIONS = [
	{ value: "a", label: "Alpha" },
	{ value: "b", label: "Beta" },
	{ value: "c", label: "Gamma" },
];

const setup = (value = "a") => {
	const onChange = vi.fn();
	render(Select, {
		props: {
			options: OPTIONS,
			value,
			label: "Letter",
			placeholder: "None",
			onChange,
		},
	});
	return {
		onChange,
		trigger: screen.getByRole("combobox", { name: "Letter" }),
	};
};

describe("Select", () => {
	it("shows the selected option's label, collapsed", () => {
		const { trigger } = setup("b");

		expect(trigger).toHaveTextContent("Beta");
		expect(trigger).toHaveAttribute("aria-expanded", "false");
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("shows the placeholder when no option matches", () => {
		const { trigger } = setup("missing");

		expect(trigger).toHaveTextContent("None");
	});

	it("opens on click and marks the selected option", async () => {
		const { trigger } = setup("b");

		await fireEvent.click(trigger);

		expect(trigger).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByRole("option", { name: "Beta" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
	});

	it("calls onChange and closes when an option is clicked", async () => {
		const { onChange, trigger } = setup("a");

		await fireEvent.click(trigger);
		await fireEvent.click(screen.getByRole("option", { name: "Gamma" }));

		expect(onChange).toHaveBeenCalledWith("c");
		expect(trigger).toHaveAttribute("aria-expanded", "false");
	});

	it("does not call onChange when the current option is picked again", async () => {
		const { onChange, trigger } = setup("a");

		await fireEvent.click(trigger);
		await fireEvent.click(screen.getByRole("option", { name: "Alpha" }));

		expect(onChange).not.toHaveBeenCalled();
	});

	it("moves with the arrow keys and picks with Enter", async () => {
		const { onChange, trigger } = setup("a");

		await fireEvent.keyDown(trigger, { key: "ArrowDown" });
		await fireEvent.keyDown(trigger, { key: "ArrowDown" });
		await fireEvent.keyDown(trigger, { key: "ArrowDown" });

		expect(trigger).toHaveAttribute(
			"aria-activedescendant",
			screen.getByRole("option", { name: "Gamma" }).id,
		);
		await fireEvent.keyDown(trigger, { key: "Enter" });

		expect(onChange).toHaveBeenCalledWith("c");
	});

	it("closes on Escape without changing the value", async () => {
		const { onChange, trigger } = setup("a");

		await fireEvent.keyDown(trigger, { key: "Enter" });
		await fireEvent.keyDown(trigger, { key: "Escape" });

		expect(trigger).toHaveAttribute("aria-expanded", "false");
		expect(onChange).not.toHaveBeenCalled();
	});

	it("closes when the pointer goes down outside it", async () => {
		const { trigger } = setup("a");

		await fireEvent.click(trigger);
		await fireEvent.pointerDown(document.body);

		expect(trigger).toHaveAttribute("aria-expanded", "false");
	});
});
