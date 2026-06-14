import path from "node:path";
import Papa from "papaparse";
import type { CsvDocument, LoadCsvOptions } from "./types";

export class CsvParseError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "CsvParseError";
	}
}

function colName(index: number): string {
	return `col${index}`;
}

function rowsFromArrays(data: string[][]): Record<string, string>[] {
	const width = data.reduce((max, row) => Math.max(max, row.length), 0);
	const columns = Array.from({ length: width }, (_, i) => colName(i));

	return data.map((row) => {
		const values: Record<string, string> = {};
		for (let i = 0; i < columns.length; i++) {
			values[columns[i]] = row[i] ?? "";
		}
		return values;
	});
}

export async function loadCsvFile(
	filePath: string,
	options: LoadCsvOptions = {},
): Promise<CsvDocument> {
	const header = options.header ?? true;
	const file = Bun.file(filePath);

	if (!(await file.exists())) {
		throw new CsvParseError(`File not found: ${filePath}`);
	}

	const text = await file.text();
	const resolvedPath = path.resolve(filePath);

	if (header) {
		const result = Papa.parse<Record<string, string>>(text, {
			header: true,
			skipEmptyLines: true,
		});

		if (result.errors.length > 0) {
			throw new CsvParseError(result.errors[0]?.message ?? "CSV parse failed");
		}

		const columns =
			result.meta.fields ?? (result.data[0] ? Object.keys(result.data[0]) : []);

		return {
			filePath: resolvedPath,
			header: true,
			columns,
			rows: result.data,
			dirty: false,
		};
	}

	const result = Papa.parse<string[]>(text, {
		header: false,
		skipEmptyLines: true,
	});

	if (result.errors.length > 0) {
		throw new CsvParseError(result.errors[0]?.message ?? "CSV parse failed");
	}

	const rows = rowsFromArrays(result.data);
	const width = rows[0] ? Object.keys(rows[0]).length : 0;
	const columns = Array.from({ length: width }, (_, i) => colName(i));

	return {
		filePath: resolvedPath,
		header: false,
		columns,
		rows,
		dirty: false,
	};
}
