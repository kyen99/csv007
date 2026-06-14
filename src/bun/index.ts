import Electrobun, {
	BrowserView,
	BrowserWindow,
	Updater,
	Utils,
} from "electrobun/bun";

import {
	type CsvDocument,
	CsvParseError,
	clearApp,
	loadCsvFile,
	registerApp,
	saveCsvFile,
	setCell,
} from "../core";
import { clearSessionsForPid } from "../core/sessions";
import type { CsvRpcType } from "../shared/rpc";
import type { LoadedCsv, RpcResult } from "../shared/types";
import {
	configureAttachServer,
	registerOpenDocument,
	startAttachServer,
	unregisterOpenDocument,
} from "./attach-server";
import { setupApplicationMenu, showError, teardownApplicationMenu } from "./menu";
import {
	getAgentSkillTargets,
	installSelectedAgentSkills,
} from "./skill-install";

const DEV_SERVER_PORT = 5173;
const DEV_SERVER_URL = `http://localhost:${DEV_SERVER_PORT}`;

let currentDoc: CsvDocument | null = null;
let openFilePath: string | null = null;
let mainWindow: BrowserWindow | null = null;
let pendingGuiDocument: LoadedCsv | null = null;

function rpcError(code: string, message: string): RpcResult<never> {
	return { ok: false, error: { code, message } };
}

function mapCoreError(error: unknown): RpcResult<never> {
	if (error instanceof CsvParseError) {
		if (error.message.startsWith("File not found")) {
			return rpcError("FILE_NOT_FOUND", error.message);
		}
		if (
			error.message.startsWith("Invalid row") ||
			error.message.startsWith("Invalid column")
		) {
			return rpcError("INVALID_CELL", error.message);
		}
		return rpcError("PARSE_ERROR", error.message);
	}

	return rpcError(
		"PARSE_ERROR",
		error instanceof Error ? error.message : "Unknown error",
	);
}

async function setOpenDocument(doc: CsvDocument | null): Promise<void> {
	if (openFilePath) {
		await unregisterOpenDocument(openFilePath);
		openFilePath = null;
	}

	currentDoc = doc;

	if (doc) {
		openFilePath = doc.filePath;
		await registerOpenDocument(doc.filePath);
	}
}

function docSnapshot(doc: CsvDocument): LoadedCsv {
	return {
		file: doc.filePath,
		columns: doc.columns,
		rowCount: doc.rows.length,
		rows: doc.rows,
	};
}

function getWebviewRpc() {
	return mainWindow?.webview.rpc as
		| {
				send: {
					documentUpdated: (data: LoadedCsv) => void;
					documentOpened: (data: LoadedCsv) => void;
					documentClosed: (data: Record<string, never>) => void;
				};
		  }
		| undefined;
}

function notifyGuiDocumentOpened(doc: LoadedCsv) {
	const webviewRpc = getWebviewRpc();
	if (webviewRpc) {
		webviewRpc.send.documentOpened(doc);
		pendingGuiDocument = null;
		return;
	}
	pendingGuiDocument = doc;
}

function flushPendingGuiDocument() {
	if (pendingGuiDocument) {
		notifyGuiDocumentOpened(pendingGuiDocument);
	}
}

function notifyGuiDocumentClosed() {
	getWebviewRpc()?.send.documentClosed({});
}

function notifyGuiDocumentUpdated(doc: LoadedCsv) {
	getWebviewRpc()?.send.documentUpdated(doc);
}

async function openCsvFromDialog(): Promise<void> {
	const paths = await Utils.openFileDialog({
		allowedFileTypes: "csv",
		canChooseFiles: true,
		canChooseDirectory: false,
		allowsMultipleSelection: false,
	});

	const file = paths.find((path) => path.length > 0);
	if (!file) {
		return;
	}

	try {
		const doc = await loadCsvFile(file);
		await setOpenDocument(doc);
		notifyGuiDocumentOpened(docSnapshot(doc));
	} catch (error) {
		const message =
			error instanceof Error ? error.message : "Failed to open file";
		await showError(message);
	}
}

async function closeCsvFromMenu(): Promise<void> {
	await setOpenDocument(null);
	notifyGuiDocumentClosed();
}

async function openFileByPath(filePath: string): Promise<RpcResult<LoadedCsv>> {
	try {
		const doc = await loadCsvFile(filePath);
		await setOpenDocument(doc);
		const snapshot = docSnapshot(doc);
		notifyGuiDocumentOpened(snapshot);
		for (const delay of [0, 100, 500, 1000]) {
			setTimeout(flushPendingGuiDocument, delay);
		}
		return { ok: true, data: snapshot };
	} catch (error) {
		return mapCoreError(error);
	}
}

async function getMainViewUrl(): Promise<string> {
	const channel = await Updater.localInfo.channel();
	if (channel === "dev") {
		try {
			await fetch(DEV_SERVER_URL, { method: "HEAD" });
			console.log(`HMR enabled: Using Vite dev server at ${DEV_SERVER_URL}`);
			return DEV_SERVER_URL;
		} catch {
			console.log(
				"Vite dev server not running. Run 'bun run dev:hmr' for HMR support.",
			);
		}
	}
	return "views://mainview/index.html";
}

const attachPort = startAttachServer();

configureAttachServer({
	getCurrentDoc: () => currentDoc,
	notifyDocumentUpdated: notifyGuiDocumentUpdated,
	openFileByPath,
});

const rpc = BrowserView.defineRPC<CsvRpcType>({
	handlers: {
		requests: {
			openFileDialog: async () => {
				const paths = await Utils.openFileDialog({
					allowedFileTypes: "csv",
					canChooseFiles: true,
					canChooseDirectory: false,
					allowsMultipleSelection: false,
				});

				const file = paths.find((path) => path.length > 0);
				if (!file) {
					return { ok: true, data: { cancelled: true } };
				}

				return { ok: true, data: { cancelled: false, file } };
			},
			loadFile: async ({ file }) => {
				try {
					const doc = await loadCsvFile(file);
					await setOpenDocument(doc);
					return {
						ok: true,
						data: {
							file: doc.filePath,
							columns: doc.columns,
							rowCount: doc.rows.length,
							rows: doc.rows,
						},
					};
				} catch (error) {
					return mapCoreError(error);
				}
			},
			setCell: async ({ row, column, value }) => {
				if (!currentDoc) {
					return rpcError("NO_FILE_OPEN", "No CSV file is open");
				}

				try {
					const { previous } = setCell(currentDoc, row, column, value);
					await saveCsvFile(currentDoc);
					return {
						ok: true,
						data: {
							file: currentDoc.filePath,
							row,
							column,
							previous,
							current: value,
						},
					};
				} catch (error) {
					return mapCoreError(error);
				}
			},
			closeFile: async () => {
				await setOpenDocument(null);
				return { ok: true, data: {} };
			},
			getOpenDocument: async () => {
				if (!currentDoc) {
					return { ok: true, data: null };
				}
				return { ok: true, data: docSnapshot(currentDoc) };
			},
			listAgentSkillTargets: async () => {
				try {
					return { ok: true, data: await getAgentSkillTargets() };
				} catch (error) {
					return rpcError(
						"SKILL_LIST_FAILED",
						error instanceof Error ? error.message : "Failed to list agents",
					);
				}
			},
			installAgentSkills: async ({ agentIds }) => {
				if (agentIds.length === 0) {
					return rpcError("NO_AGENTS_SELECTED", "Select at least one agent");
				}

				try {
					const result = await installSelectedAgentSkills(agentIds);
					if (result.errors.length > 0 && result.installed.length === 0) {
						return rpcError(
							"SKILL_INSTALL_FAILED",
							result.errors.map((entry) => entry.message).join("; "),
						);
					}
					return { ok: true, data: result };
				} catch (error) {
					return rpcError(
						"SKILL_INSTALL_FAILED",
						error instanceof Error ? error.message : "Failed to install skill",
					);
				}
			},
		},
	},
});

const url = await getMainViewUrl();

mainWindow = new BrowserWindow({
	title: "csv007",
	url,
	frame: {
		width: 900,
		height: 700,
		x: 200,
		y: 200,
	},
	rpc,
});

flushPendingGuiDocument();
await registerApp({ port: attachPort, pid: process.pid });

function notifyGuiOpenSettings() {
	getWebviewRpc()?.send.openSettings({});
}

setupApplicationMenu({
	onOpen: openCsvFromDialog,
	onClose: closeCsvFromMenu,
	onSettings: () => {
		notifyGuiOpenSettings();
	},
});

Electrobun.events.on("before-quit", async () => {
	teardownApplicationMenu();
	await setOpenDocument(null);
	await clearSessionsForPid(process.pid);
	await clearApp();
});

console.log("csv007 started");
