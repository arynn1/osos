import { exportFilename } from "./export-filename.ts";

export function ganttFilename(
	algorithm: string,
	exportedAt = new Date(),
	quantum?: number,
): string {
	return exportFilename(algorithm, "gantt", "pdf", exportedAt, quantum);
}
