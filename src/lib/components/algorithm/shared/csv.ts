// CSV text building and browser download.
export type CsvRow = readonly (string | number)[];

const field = (value: string | number): string => {
	const text = String(value);
	return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function toCsv(rows: readonly CsvRow[]): string {
	return rows.map((row) => row.map(field).join(",")).join("\n");
}

export function downloadCsv(filename: string, csv: string): void {
	const url = URL.createObjectURL(
		new Blob([csv], { type: "text/csv;charset=utf-8" }),
	);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}
