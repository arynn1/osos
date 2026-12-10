export function exportFilename(
	algorithm: string,
	kind: "results" | "gantt" | "processes",
	extension: "csv" | "pdf" | "png",
	exportedAt = new Date(),
	quantum?: number,
): string {
	const pad = (value: number): string => String(value).padStart(2, "0");
	const timestamp = [
		`${exportedAt.getFullYear()}-${pad(exportedAt.getMonth() + 1)}-${pad(exportedAt.getDate())}`,
		`${pad(exportedAt.getHours())}-${pad(exportedAt.getMinutes())}-${pad(exportedAt.getSeconds())}`,
	].join("_");

	const quantumSuffix = quantum === undefined ? "" : `-q${quantum}`;
	return `${algorithm}${quantumSuffix}-${kind}-${timestamp}.${extension}`;
}
