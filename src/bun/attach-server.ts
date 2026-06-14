import { type ParsedArgs, parseArgs } from "../cli/args";
import { isBufferUpdateCommand, runCommand } from "../cli/commands";
import type { CsvDocument } from "../core";
import { registerSession, unregisterSession } from "../core/sessions";
import type { LoadedCsv, OpenFileStatus, RpcResult } from "../shared/types";

type NotifyDocumentUpdated = (doc: LoadedCsv) => void;
type OpenFileByPath = (filePath: string) => Promise<RpcResult<LoadedCsv>>;

let attachPort: number | null = null;
let getCurrentDoc: (() => CsvDocument | null) | null = null;
let notifyDocumentUpdated: NotifyDocumentUpdated | null = null;
let openFileByPath: OpenFileByPath | null = null;

export function configureAttachServer(deps: {
	getCurrentDoc: () => CsvDocument | null;
	notifyDocumentUpdated: NotifyDocumentUpdated;
	openFileByPath: OpenFileByPath;
}) {
	getCurrentDoc = deps.getCurrentDoc;
	notifyDocumentUpdated = deps.notifyDocumentUpdated;
	openFileByPath = deps.openFileByPath;
}

function docSnapshot(doc: CsvDocument): LoadedCsv {
	return {
		file: doc.filePath,
		columns: doc.columns,
		rowCount: doc.rows.length,
		rows: doc.rows,
		dirty: doc.dirty,
	};
}

function docStatus(doc: CsvDocument): OpenFileStatus {
	return {
		file: doc.filePath,
		dirty: doc.dirty,
		rowCount: doc.rows.length,
		columns: doc.columns,
	};
}

type AttachRequestBody = {
	command?: unknown;
	file?: unknown;
	header?: unknown;
	limit?: unknown;
	offset?: unknown;
	row?: unknown;
	column?: unknown;
	value?: unknown;
	values?: unknown;
};

function parseRequestBody(body: unknown): ParsedArgs | null {
	if (!body || typeof body !== "object") {
		return null;
	}

	const argv: string[] = [];
	const record = body as AttachRequestBody;

	if (typeof record.command === "string") {
		argv.push(record.command);
	}

	if (typeof record.file === "string") {
		argv.push("--file", record.file);
	}

	if (record.header === false) {
		argv.push("--no-header");
	}

	if (record.limit !== undefined) {
		argv.push("--limit", String(record.limit));
	}

	if (record.offset !== undefined) {
		argv.push("--offset", String(record.offset));
	}

	if (record.row !== undefined) {
		argv.push("--row", String(record.row));
	}

	if (typeof record.column === "string") {
		argv.push("--column", record.column);
	}

	if (record.value !== undefined && record.value !== null) {
		argv.push("--value", String(record.value));
	}

	if (typeof record.values === "string") {
		argv.push("--values", record.values);
	}

	return parseArgs(argv);
}

export function startAttachServer(): number {
	const server = Bun.serve({
		hostname: "127.0.0.1",
		port: 0,
		fetch: async (request) => {
			const url = new URL(request.url);

			if (request.method !== "POST" || url.pathname !== "/cli") {
				return new Response("Not found", { status: 404 });
			}

			let payload: unknown;
			try {
				payload = await request.json();
			} catch {
				const body: RpcResult<never> = {
					ok: false,
					error: { code: "INVALID_ARGS", message: "Invalid JSON body" },
				};
				return Response.json(body);
			}

			const args = parseRequestBody(payload);
			if (!args?.command) {
				const body: RpcResult<never> = {
					ok: false,
					error: { code: "INVALID_ARGS", message: "Invalid attach request" },
				};
				return Response.json(body);
			}

			if (args.command === "status") {
				const currentDoc = getCurrentDoc?.() ?? null;
				const body: RpcResult<{ openFile: OpenFileStatus | null }> = {
					ok: true,
					data: {
						openFile: currentDoc ? docStatus(currentDoc) : null,
					},
				};
				return Response.json(body);
			}

			if (!args.file) {
				const body: RpcResult<never> = {
					ok: false,
					error: { code: "INVALID_ARGS", message: "Invalid attach request" },
				};
				return Response.json(body);
			}

			if (args.command === "open") {
				if (!openFileByPath) {
					const body: RpcResult<never> = {
						ok: false,
						error: {
							code: "OPEN_FAILED",
							message: "Open handler not configured",
						},
					};
					return Response.json(body);
				}
				return Response.json(await openFileByPath(args.file));
			}

			const currentDoc = getCurrentDoc?.() ?? null;
			if (!currentDoc) {
				const body: RpcResult<never> = {
					ok: false,
					error: { code: "NO_FILE_OPEN", message: "No CSV file is open" },
				};
				return Response.json(body);
			}

			if (args.file !== currentDoc.filePath) {
				const body: RpcResult<never> = {
					ok: false,
					error: {
						code: "ATTACH_MISMATCH",
						message: "Requested file does not match open document",
					},
				};
				return Response.json(body);
			}

			const result = await runCommand(args, currentDoc, { persist: false });

			if (
				result.ok &&
				isBufferUpdateCommand(args.command) &&
				notifyDocumentUpdated
			) {
				notifyDocumentUpdated(docSnapshot(currentDoc));
			}

			return Response.json(result);
		},
	});

	const port = server.port;
	if (!port) {
		throw new Error("Failed to start attach server");
	}

	attachPort = port;
	return port;
}

export function getAttachPort(): number | null {
	return attachPort;
}

export async function registerOpenDocument(filePath: string): Promise<void> {
	if (attachPort === null) {
		return;
	}

	await registerSession(filePath, {
		port: attachPort,
		pid: process.pid,
	});
}

export async function unregisterOpenDocument(filePath: string): Promise<void> {
	await unregisterSession(filePath);
}
