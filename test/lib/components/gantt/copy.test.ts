import { afterEach, describe, expect, it, vi } from "vitest";
import { copyImage, readTheme } from "#lib/components/gantt/copy.ts";

describe("readTheme", () => {
	it("reads the image colours from the theme tokens", () => {
		const root = document.createElement("div");
		root.style.setProperty("--color-bg", "black");
		root.style.setProperty("--color-accent", "pink");
		root.style.setProperty("--color-process-3", "green");
		document.body.append(root);

		const theme = readTheme(root);

		expect(theme.background).toBe("black");
		expect(theme.accent).toBe("pink");
		expect(theme.processes).toHaveLength(10);
		expect(theme.processes[2]).toBe("green");
		root.remove();
	});
});

describe("copyImage", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("copies the png to the clipboard", async () => {
		const write = vi.fn().mockResolvedValue(undefined);
		const items: unknown[] = [];
		vi.stubGlobal("navigator", { clipboard: { write } });
		vi.stubGlobal(
			"ClipboardItem",
			class {
				constructor(data: unknown) {
					items.push(data);
				}
			},
		);
		const png = Promise.resolve(new Blob(["png"], { type: "image/png" }));

		await expect(copyImage(png, "chart.png")).resolves.toBe("copied");
		expect(write).toHaveBeenCalledOnce();
		expect(items).toEqual([{ "image/png": png }]);
	});

	it("downloads the png when the clipboard refuses", async () => {
		vi.stubGlobal("navigator", {
			clipboard: { write: vi.fn().mockRejectedValue(new Error("denied")) },
		});
		vi.stubGlobal("ClipboardItem", class {});
		vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:png");
		vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
		let filename: string | undefined;
		vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
			this: HTMLAnchorElement,
		) {
			filename = this.download;
		});

		await expect(
			copyImage(Promise.resolve(new Blob(["png"])), "chart.png"),
		).resolves.toBe("downloaded");
		expect(filename).toBe("chart.png");
	});

	it("fails when the image could not be made", async () => {
		vi.stubGlobal("navigator", {
			clipboard: { write: vi.fn().mockRejectedValue(new Error("denied")) },
		});
		vi.stubGlobal("ClipboardItem", class {});

		await expect(
			copyImage(Promise.reject(new Error("no canvas")), "chart.png"),
		).rejects.toThrow("no canvas");
	});
});
