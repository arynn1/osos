import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import {
	findPreset,
	PRESETS,
	type Preset,
	presetProcesses,
} from "#lib/algorithms/presets.ts";
import { SAMPLE_WORKLOAD } from "#lib/algorithms/registry.ts";
import ScenarioPicker from "#lib/components/algorithm/shared/ScenarioPicker.svelte";
import type { Process } from "#lib/scheduling/shared/types.ts";

const withoutPriority = SAMPLE_WORKLOAD.map(({ id, arrival, burst }) => ({
	id,
	arrival,
	burst,
}));

const preset = (key: string): Preset => {
	const found = findPreset(key);
	if (!found) throw new Error(`Missing preset "${key}"`);
	return found;
};

const setup = (processes: readonly Process[], showPriority = false) => {
	const onLoad = vi.fn();
	render(ScenarioPicker, { props: { processes, showPriority, onLoad } });
	return {
		onLoad,
		trigger: screen.getByRole("combobox", { name: "Scenario" }),
	};
};

describe("ScenarioPicker", () => {
	it("lists every preset", async () => {
		const { trigger } = setup(withoutPriority);

		await fireEvent.click(trigger);

		expect(
			screen.getAllByRole("option").map((option) => option.textContent?.trim()),
		).toEqual(PRESETS.map((preset) => preset.name));
	});

	it("shows the preset that matches the current processes", () => {
		const { trigger } = setup(withoutPriority);

		expect(trigger).toHaveTextContent("Textbook");
	});

	it("shows custom once the processes match no preset", () => {
		const edited = withoutPriority.map((process) =>
			process.id === "P1" ? { ...process, burst: 9 } : process,
		);
		const { trigger } = setup(edited);

		expect(trigger).toHaveTextContent("Custom");
	});

	it("loads a preset without priorities when they are hidden", async () => {
		const { onLoad, trigger } = setup(withoutPriority);

		await fireEvent.click(trigger);
		await fireEvent.click(screen.getByRole("option", { name: "Idle CPU" }));

		expect(onLoad).toHaveBeenCalledWith(
			presetProcesses(preset("idle"), 5).map(({ id, arrival, burst }) => ({
				id,
				arrival,
				burst,
			})),
		);
	});

	it("loads a preset with priorities when they are shown", async () => {
		const { onLoad, trigger } = setup(SAMPLE_WORKLOAD, true);

		await fireEvent.click(trigger);
		await fireEvent.click(screen.getByRole("option", { name: "Starvation" }));

		expect(onLoad).toHaveBeenCalledWith(
			presetProcesses(preset("starvation"), 5),
		);
	});

	it("recognises a preset built for the current process count", () => {
		const { trigger } = setup(presetProcesses(preset("convoy"), 8), true);

		expect(trigger).toHaveTextContent("Convoy effect");
	});

	it("loads a preset with as many processes as the table has", async () => {
		const sevenProcesses = presetProcesses(preset("textbook"), 7);
		const { onLoad, trigger } = setup(sevenProcesses, true);

		await fireEvent.click(trigger);
		await fireEvent.click(screen.getByRole("option", { name: "Starvation" }));

		expect(onLoad).toHaveBeenCalledWith(
			presetProcesses(preset("starvation"), 7),
		);
	});
});
