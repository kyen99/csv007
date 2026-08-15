import Papa from "papaparse";
import { CsvParseError } from "./parse";
import type { CsvDocument } from "./types";

export function setCell(
	doc: CsvDocument,
	row: number,
	column: string,
	value: string,
): { previous: string } {
	if (row < 0 || row >= doc.rows.length) {
		throw new CsvParseError(`Invalid row: ${row}`);
	}

	if (!doc.columns.includes(column)) {
		throw new CsvParseError(`Invalid column: ${column}`);
	}

	const previous = doc.rows[row]?.[column] ?? "";
	doc.rows[row][column] = value;

	return { previous };
}

export async function saveCsvFile(doc: CsvDocument): Promise<void> {
	const csv = doc.header
		? Papa.unparse(doc.rows, {
				columns: doc.columns,
				delimiter: doc.delimiter,
			})
		: Papa.unparse(
				doc.rows.map((row) => doc.columns.map((column) => row[column] ?? "")),
				{ delimiter: doc.delimiter },
			);

	await Bun.write(doc.filePath, csv);
	doc.dirty = false;
}

export function addRow(
	doc: CsvDocument,
	values: Record<string, string>,
): { row: number } {
	for (const key of Object.keys(values)) {
		if (!doc.columns.includes(key)) {
			throw new CsvParseError(`Invalid column in values: ${key}`);
		}
	}

	const row: Record<string, string> = {};
	for (const column of doc.columns) {
		row[column] = values[column] ?? "";
	}

	doc.rows.push(row);
	return { row: doc.rows.length - 1 };
}

export function deleteRow(
	doc: CsvDocument,
	row: number,
): { deleted: Record<string, string> } {
	if (row < 0 || row >= doc.rows.length) {
		throw new CsvParseError(`Invalid row: ${row}`);
	}

	const deleted = doc.rows.splice(row, 1)[0];
	if (!deleted) {
		throw new CsvParseError(`Invalid row: ${row}`);
	}

	return { deleted };
}
