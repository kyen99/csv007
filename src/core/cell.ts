import { CsvParseError } from "./parse";
import type { CsvDocument } from "./types";

export function getCell(doc: CsvDocument, row: number, column: string): string {
	if (row < 0 || row >= doc.rows.length) {
		throw new CsvParseError(`Invalid row: ${row}`);
	}

	if (!doc.columns.includes(column)) {
		throw new CsvParseError(`Invalid column: ${column}`);
	}

	return doc.rows[row]?.[column] ?? "";
}
