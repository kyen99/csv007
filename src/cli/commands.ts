import path from "node:path";
import type { CsvDocument } from "../core";
import {
	addRow,
	CsvParseError,
	deleteRow,
	effectiveLimit,
	getCell,
	getRows,
	getSchema,
	loadCsvFile,
	saveCsvFile,
	setCell,
} from "../core";
import type { RpcResult } from "../shared/types";
import type { ParsedArgs } from "./args";
import type { ErrorCode } from "./output";

export function mapCoreError(error: unknown): {
	code: ErrorCode;
	message: string;
} {
	if (error instanceof CsvParseError) {
		if (error.message.startsWith("File not found")) {
			return { code: "FILE_NOT_FOUND", message: error.message };
		}
		if (
			error.message.startsWith("Invalid row") ||
			error.message.startsWith("Invalid column")
		) {
			return { code: "INVALID_CELL", message: error.message };
		}
		return { code: "PARSE_ERROR", message: error.message };
	}

	return {
		code: "PARSE_ERROR",
		message: error instanceof Error ? error.message : "Unknown error",
	};
}

function rpcError(code: ErrorCode, message: string): RpcResult<never> {
	return { ok: false, error: { code, message } };
}

function parseValuesJson(raw: string): Record<string, string> {
	try {
		const parsed = JSON.parse(raw) as unknown;
		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
			throw new Error("values must be a JSON object");
		}

		const values: Record<string, string> = {};
		for (const [key, value] of Object.entries(parsed)) {
			values[key] = String(value);
		}
		return values;
	} catch (error) {
		throw new CsvParseError(
			error instanceof Error ? error.message : "Invalid --values JSON",
		);
	}
}

const MUTATION_COMMANDS = new Set(["set", "add-row", "delete-row"]);

export function isMutationCommand(command: string): boolean {
	return MUTATION_COMMANDS.has(command);
}

export function isBufferUpdateCommand(command: string): boolean {
	return MUTATION_COMMANDS.has(command) || command === "save";
}

export type RunCommandOptions = {
	persist?: boolean;
};

export async function runCommand(
	args: ParsedArgs,
	existingDoc?: CsvDocument,
	options: RunCommandOptions = {},
): Promise<RpcResult<unknown>> {
	const persist = options.persist ?? !existingDoc;
	const { command, file, header, limit, offset, row, column, value, values } =
		args;

	if (!file || !command) {
		return rpcError("INVALID_ARGS", "Missing command or file");
	}

	try {
		const doc = existingDoc ?? (await loadCsvFile(file, { header }));
		const schema = getSchema(doc);

		if (command === "schema") {
			return {
				ok: true,
				data: {
					file: doc.filePath,
					header: doc.header,
					columns: schema.columns,
					rowCount: schema.rowCount,
				},
			};
		}

		if (command === "rows") {
			const rows = getRows(doc, { limit, offset });
			return {
				ok: true,
				data: {
					file: doc.filePath,
					header: doc.header,
					columns: schema.columns,
					offset: offset ?? 0,
					limit: effectiveLimit({ limit, offset }, rows.length),
					rows,
				},
			};
		}

		if (command === "get") {
			if (row === undefined || !column) {
				return rpcError("INVALID_ARGS", "get requires --row and --column");
			}
			return {
				ok: true,
				data: {
					file: doc.filePath,
					row,
					column,
					value: getCell(doc, row, column),
				},
			};
		}

		if (command === "set") {
			if (row === undefined || !column || value === null) {
				return rpcError(
					"INVALID_ARGS",
					"set requires --row, --column, and --value",
				);
			}
			const { previous } = setCell(doc, row, column, value);
			if (persist) {
				await saveCsvFile(doc);
			} else {
				doc.dirty = true;
			}
			return {
				ok: true,
				data: {
					file: doc.filePath,
					row,
					column,
					previous,
					current: value,
					dirty: doc.dirty,
				},
			};
		}

		if (command === "add-row") {
			if (!values) {
				return rpcError("INVALID_ARGS", "add-row requires --values");
			}
			let parsedValues: Record<string, string>;
			try {
				parsedValues = parseValuesJson(values);
			} catch (error) {
				const mapped = mapCoreError(error);
				return rpcError(
					mapped.code === "PARSE_ERROR" ? "INVALID_VALUES" : mapped.code,
					mapped.message,
				);
			}

			const added = addRow(doc, parsedValues);
			if (persist) {
				await saveCsvFile(doc);
			} else {
				doc.dirty = true;
			}
			return {
				ok: true,
				data: {
					file: doc.filePath,
					row: added.row,
					values: doc.rows[added.row] ?? parsedValues,
					dirty: doc.dirty,
				},
			};
		}

		if (command === "delete-row") {
			if (row === undefined) {
				return rpcError("INVALID_ARGS", "delete-row requires --row");
			}
			const { deleted } = deleteRow(doc, row);
			if (persist) {
				await saveCsvFile(doc);
			} else {
				doc.dirty = true;
			}
			return {
				ok: true,
				data: {
					file: doc.filePath,
					row,
					deleted,
					dirty: doc.dirty,
				},
			};
		}

		if (command === "save") {
			if (!existingDoc) {
				return rpcError(
					"NO_FILE_OPEN",
					"save requires the file to be open in the GUI",
				);
			}
			await saveCsvFile(doc);
			return {
				ok: true,
				data: {
					file: doc.filePath,
					dirty: false,
				},
			};
		}

		return rpcError("UNKNOWN_COMMAND", `Unknown command: ${command}`);
	} catch (error) {
		const mapped = mapCoreError(error);
		return rpcError(mapped.code, mapped.message);
	}
}

export function resolveFilePath(file: string): string {
	return path.resolve(file);
}
