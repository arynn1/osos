import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import CopyImageButton from "#lib/components/gantt/CopyImageButton.svelte";
import * as copy from "#lib/components/gantt/copy.ts";
import type { GanttImage } from "#lib/components/gantt/image.ts";

const image = (): GanttImage => ({
	title: "FCFS",
	time: 2,
	details: [],
	rows: [
		{
			label: "FCFS",
			schedule: {
				segments: [{ kind: "run", process: "P1", start: 0, end: 2 }],
				results: [],
			},
			details: [],
		},
	],
});

describe("CopyImageButton", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it("copies the image and confirms it", async () => {
		vi.spyOn(copy, "renderPng").mockResolvedValue(new Blob());
		const copyImage = vi.spyOn(copy, "copyImage").mockResolvedValue("copied");
		render(CopyImageButton, { props: { image, filename: () => "fcfs.png" } });

		await fireEvent.click(screen.getByRole("button", { name: "Copy image" }));

		expect(copyImage).toHaveBeenCalledWith(expect.any(Promise), "fcfs.png");
		await vi.waitFor(() =>
			expect(screen.getByRole("status")).toHaveTextContent("Image copied"),
		);
		expect(screen.getByRole("button", { name: "Copy image" })).toHaveAttribute(
			"data-status",
			"copied",
		);
	});

	it("says when the copy failed", async () => {
		vi.spyOn(copy, "renderPng").mockResolvedValue(new Blob());
		vi.spyOn(copy, "copyImage").mockRejectedValue(new Error("no canvas"));
		render(CopyImageButton, { props: { image, filename: () => "fcfs.png" } });

		await fireEvent.click(screen.getByRole("button", { name: "Copy image" }));

		await vi.waitFor(() =>
			expect(screen.getByRole("status")).toHaveTextContent("Copy failed"),
		);
	});
});
