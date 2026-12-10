import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadCsv, toCsv } from "#lib/components/algorithm/shared/csv.ts";

describe("toCsv", () => {
	it("joins fields with commas and rows with newlines", () => {
		expect(
			toCsv([
				["Process", "Burst"],
				["P1", 3],
			]),
		).toBe("Process,Burst\nP1,3");
	});

	it("quotes fields that contain commas, quotes or line breaks", () => {
		expect(toCsv([['P,"1"', "a\nb", "plain"]])).toBe('"P,""1""","a\nb",plain');
	});
});

describe("downloadCsv", () => {
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("downloads the text under the given filename and revokes the URL", async () => {
		vi.useFakeTimers();
		let blob: Blob | undefined;
		vi.spyOn(URL, "createObjectURL").mockImplementation((value) => {
			if (value instanceof Blob) blob = value;
			return "blob:csv";
		});
		const revoke = vi
			.spyOn(URL, "revokeObjectURL")
			.mockImplementation(() => {});
		let filename: string | undefined;
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			filename = this.download;
		});

		downloadCsv("fcfs-gantt.csv", "a,b");
		vi.runAllTimers();

		expect(filename).toBe("fcfs-gantt.csv");
		expect(blob?.type).toBe("text/csv;charset=utf-8");
		expect(await blob?.text()).toBe("a,b");
		expect(revoke).toHaveBeenCalledWith("blob:csv");
	});
});
