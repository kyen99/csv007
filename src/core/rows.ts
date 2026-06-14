import type { CsvDocument, CsvRow, GetRowsOptions } from "./types";

export function getRows(
	doc: CsvDocument,
	options: GetRowsOptions = {},
): CsvRow[] {
	const offset = options.offset ?? 0;
	const sliced = doc.rows.slice(offset);
	const limited =
		options.limit !== undefined ? sliced.slice(0, options.limit) : sliced;

	return limited.map((values, index) => ({
		row: offset + index,
		values,
	}));
}

export function effectiveLimit(
	options: GetRowsOptions,
	returnedCount: number,
): number {
	return options.limit ?? returnedCount;
}
