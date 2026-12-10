// Prints one marked Gantt chart through the browser's print dialog.
import { tick } from "svelte";

export async function printGantt(
	filename: string,
	mark: (isPrinting: boolean) => void,
): Promise<void> {
	mark(true);
	await tick();

	const previousTitle = document.title;
	const cleanup = (): void => {
		document.title = previousTitle;
		delete document.body.dataset.ganttPrint;
		mark(false);
	};

	document.title = filename.replace(/\.pdf$/, "");
	document.body.dataset.ganttPrint = "";
	window.addEventListener("afterprint", cleanup, { once: true });

	try {
		window.print();
	} catch (error) {
		window.removeEventListener("afterprint", cleanup);
		cleanup();
		throw error;
	}
}
