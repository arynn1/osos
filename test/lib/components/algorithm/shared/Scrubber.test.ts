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

	it("steps up or down when a chevron is tapped", async () => {
		const { onChange, field } = setup();
		const [down, up] = field.querySelectorAll<HTMLElement>("[data-step]");

		await fireEvent.pointerDown(up, { pointerId: 1, button: 0, clientX: 90 });
		await fireEvent.pointerUp(field, { pointerId: 1, clientX: 90 });
		await fireEvent.pointerDown(down, { pointerId: 2, button: 0, clientX: 10 });
		await fireEvent.pointerUp(field, { pointerId: 2, clientX: 10 });

		expect(onChange.mock.calls).toEqual([[6], [4]]);
	});

	it("does not also step when a drag ends on a chevron", async () => {
		const { onChange, field } = setup();
		const up = field.querySelector<HTMLElement>('[data-step="1"]');
		if (!up) throw new Error("missing chevron");

		await fireEvent.pointerDown(up, { pointerId: 1, button: 0, clientX: 90 });
		await fireEvent.pointerMove(field, { pointerId: 1, clientX: 106 });
		await fireEvent.pointerUp(field, { pointerId: 1, clientX: 106 });

		expect(onChange.mock.calls).toEqual([[7]]);
	});

	it("ignores a tap on the value itself", async () => {
		const { onChange, field } = setup();

		await fireEvent.pointerDown(field, {
			pointerId: 1,
			button: 0,
			clientX: 50,
		});
		await fireEvent.pointerUp(field, { pointerId: 1, clientX: 50 });

		expect(onChange).not.toHaveBeenCalled();
	});
});
