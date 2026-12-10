import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import WorkloadTable from "#lib/components/algorithm/shared/WorkloadTable.svelte";
import type { Process, ProcessResult } from "#lib/scheduling/shared/types.ts";

const processes: Process[] = [
	{ id: "P1", arrival: 0, burst: 3 },
	{ id: "P2", arrival: 1, burst: 2 },
];

const results: ProcessResult[] = [
	{
		id: "P1",
		arrival: 0,
		burst: 3,
		start: 0,
		completion: 3,
		turnaround: 3,
		waiting: 0,
		response: 0,
	},
	{
		id: "P2",
		arrival: 1,
		burst: 2,
		start: 3,
		completion: 5,
		turnaround: 4,
		waiting: 2,
		response: 2,
	},
];

describe("WorkloadTable export", () => {
	it("calls onExport when the export button is clicked", async () => {
		const onExport = vi.fn();
		render(WorkloadTable, {
			props: {
				processes,
				results,
				time: 5,
				canExport: true,
				onChange: vi.fn(),
				onExport,
			},
		});

		await fireEvent.click(screen.getByRole("button", { name: "Export CSV" }));

		expect(onExport).toHaveBeenCalledOnce();
	});

	it("disables the export button when export is not allowed", () => {
		render(WorkloadTable, {
			props: {
				processes: [],
				showOutcome: false,
				time: 0,
				onChange: vi.fn(),
				onExport: vi.fn(),
			},
		});

		expect(screen.getByRole("button", { name: "Export CSV" })).toBeDisabled();
	});

	it("hides the export button without an export handler", () => {
		render(WorkloadTable, {
			props: { processes, results, time: 5, onChange: vi.fn() },
		});

		expect(
			screen.queryByRole("button", { name: "Export CSV" }),
		).not.toBeInTheDocument();
	});
});
