import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import Scrubber from "#lib/components/algorithm/shared/Scrubber.svelte";

const setup = (value = 5) => {
	const onChange = vi.fn();
	render(Scrubber, {
		props: { value, min: 1, max: 20, label: "Burst time for P1", onChange },
	});
	return {
		onChange,
		field: screen.getByRole("spinbutton", { name: "Burst time for P1" }),
	};
};

describe("Scrubber", () => {
	it("changes the value one step per eight pixels dragged", async () => {
		const { onChange, field } = setup();

		await fireEvent.pointerDown(field, {
			pointerId: 1,
			button: 0,
			clientX: 100,
		});
		await fireEvent.pointerMove(field, { pointerId: 1, clientX: 124 });

		expect(onChange).toHaveBeenLastCalledWith(8);
	});

	it("drags left to lower the value and stops at the minimum", async () => {
		const { onChange, field } = setup(3);

		await fireEvent.pointerDown(field, {
			pointerId: 1,
			button: 0,
			clientX: 100,
		});
		await fireEvent.pointerMove(field, { pointerId: 1, clientX: 0 });

		expect(onChange).toHaveBeenLastCalledWith(1);
	});

	it("ignores movement once the pointer is released", async () => {
		const { onChange, field } = setup();

		await fireEvent.pointerDown(field, {
			pointerId: 1,
			button: 0,
			clientX: 100,
		});
		await fireEvent.pointerUp(field, { pointerId: 1, clientX: 100 });
		await fireEvent.pointerMove(field, { pointerId: 1, clientX: 200 });

		expect(onChange).not.toHaveBeenCalled();
	});

	it("still steps from the keyboard", async () => {
		const { onChange, field } = setup();

		await fireEvent.keyDown(field, { key: "ArrowRight" });
		await fireEvent.keyDown(field, { key: "End" });

		expect(onChange.mock.calls).toEqual([[6], [20]]);
	});
});
