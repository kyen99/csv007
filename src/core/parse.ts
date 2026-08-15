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

function stripBom(text: string): string {
	return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

const DELIMITER_CANDIDATES = [",", ";", "\t", "|"];

function detectDelimiter(headerLine: string): string {
	let best = ",";
	let bestCount = 0;

	for (const delimiter of DELIMITER_CANDIDATES) {
		const count = headerLine.split(delimiter).length - 1;
		if (count > bestCount) {
			bestCount = count;
			best = delimiter;
		}
	}

	return best;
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

	const text = stripBom(await file.text());
	const resolvedPath = path.resolve(filePath);
	const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
	const delimiter = detectDelimiter(firstLine);

	if (header) {
		const result = Papa.parse<Record<string, string>>(text, {
			header: true,
			skipEmptyLines: true,
			delimiter,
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
			delimiter,
		};
	}

	const result = Papa.parse<string[]>(text, {
		header: false,
		skipEmptyLines: true,
		delimiter,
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
		delimiter,
	};
}
