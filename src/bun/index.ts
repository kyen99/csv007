// biome-ignore assist/source/organizeImports: the bootstrap must run before Electrobun initializes.
import { registerOpenUrlHandler } from "./open-url-bootstrap";
import path from "node:path";
import { fileURLToPath } from "node:url";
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
import {
	docSnapshot,
	promptSaveAsPath,
	promptUnsavedChanges,
	saveDocument,
} from "./document";
import {
	setupApplicationMenu,
	showError,
	teardownApplicationMenu,
} from "./menu";
import {
	getAgentSkillTargets,
	installSelectedAgentSkills,
} from "./skill-install";
import {
	applyReadyUpdate,
	checkForUpdatesNow,
	getAppSettings,
	maybeCheckForUpdates,
	setAutoUpdateEnabled,
	shouldApplyUpdateOnQuit,
} from "./updates";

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

function getWebviewRpc() {
	return mainWindow?.webview.rpc as
		| {
				send: {
					documentUpdated: (data: LoadedCsv) => void;
					documentOpened: (data: LoadedCsv) => void;
					documentClosed: (data: Record<string, never>) => void;
					openSettings: (data: Record<string, never>) => void;
				};
		  }
		| undefined;
}

function notifyGuiDocumentOpened(doc: LoadedCsv) {
	pendingGuiDocument = doc;
	tryNotifyGuiDocumentOpened();
}

function tryNotifyGuiDocumentOpened() {
	if (!pendingGuiDocument) {
		return;
	}
	getWebviewRpc()?.send.documentOpened(pendingGuiDocument);
}

function flushPendingGuiDocument() {
	tryNotifyGuiDocumentOpened();
}

function notifyGuiDocumentClosed() {
	getWebviewRpc()?.send.documentClosed({});
}

function notifyGuiDocumentUpdated(doc: LoadedCsv) {
	getWebviewRpc()?.send.documentUpdated(doc);
}

async function saveCurrentDocument(): Promise<boolean> {
	if (!currentDoc) {
		return true;
	}

	const saved = await saveDocument(currentDoc);
	if (!saved) {
		await showError("Failed to save file");
		return false;
	}

	notifyGuiDocumentUpdated(docSnapshot(currentDoc));
	return true;
}

async function saveAsCurrentDocument(): Promise<boolean> {
	if (!currentDoc) {
		return true;
	}

	const newPath = await promptSaveAsPath(currentDoc.filePath);
	if (!newPath) {
		return false;
	}

	const oldPath = currentDoc.filePath;
	currentDoc.filePath = path.resolve(newPath);

	const saved = await saveDocument(currentDoc);
	if (!saved) {
		currentDoc.filePath = oldPath;
		await showError("Failed to save file");
		return false;
	}

	if (openFilePath) {
		await unregisterOpenDocument(openFilePath);
	}
	openFilePath = currentDoc.filePath;
	await registerOpenDocument(currentDoc.filePath);
	notifyGuiDocumentOpened(docSnapshot(currentDoc));
	return true;
}

async function closeCurrentDocument(): Promise<boolean> {
	if (!currentDoc) {
		return true;
	}

	const action = await promptUnsavedChanges(currentDoc);
	if (action === "cancel") {
		return false;
	}
	if (action === "save") {
		const saved = await saveCurrentDocument();
		if (!saved) {
			return false;
		}
	}

	await setOpenDocument(null);
	notifyGuiDocumentClosed();
	return true;
}

async function tryQuit(): Promise<void> {
	if (currentDoc) {
		const action = await promptUnsavedChanges(currentDoc);
		if (action === "cancel") {
			return;
		}
		if (action === "save") {
			const saved = await saveCurrentDocument();
			if (!saved) {
				return;
			}
		}
		await setOpenDocument(null);
	}

	teardownApplicationMenu();
	await clearSessionsForPid(process.pid);
	await clearApp();
	Utils.quit();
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
	await closeCurrentDocument();
}

function pathFromOpenUrl(url: string): string | null {
	if (!url.startsWith("file://")) {
		return null;
	}
	try {
		return fileURLToPath(url);
	} catch {
		return null;
	}
}

async function openFileByPath(filePath: string): Promise<RpcResult<LoadedCsv>> {
	try {
		const doc = await loadCsvFile(filePath);
		await setOpenDocument(doc);
		await registerApp({ port: attachPort, pid: process.pid });
		const snapshot = docSnapshot(doc);
		notifyGuiDocumentOpened(snapshot);
		for (const delay of [0, 100, 250, 500, 1000, 2000, 5000]) {
			setTimeout(tryNotifyGuiDocumentOpened, delay);
		}
		return { ok: true, data: snapshot };
	} catch (error) {
		return mapCoreError(error);
	}
}

async function getMainViewUrl(): Promise<string> {
	// Only use Vite HMR when explicitly enabled (dev:hmr). Installed dev builds
	// must not auto-detect port 5173 — another Vite server breaks RPC.
	// biome-ignore lint/complexity/useLiteralKeys: TypeScript 7 removed ProcessEnv dot-property access.
	if (process.env["CSV007_HMR"] === "1") {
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

registerOpenUrlHandler(Electrobun.events, async (event) => {
	const e = event as { data: { url: string } };
	const filePath = pathFromOpenUrl(e.data.url);
	if (!filePath) {
		return;
	}
	const result = await openFileByPath(filePath);
	if (!result.ok) {
		await showError(result.error.message);
	}
});

const rpc = BrowserView.defineRPC<CsvRpcType>({
	maxRequestTime: 120_000,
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
					await registerApp({ port: attachPort, pid: process.pid });
					const snapshot = docSnapshot(doc);
					notifyGuiDocumentOpened(snapshot);
					return {
						ok: true,
						data: snapshot,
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
					currentDoc.dirty = true;
					const snapshot = docSnapshot(currentDoc);
					notifyGuiDocumentUpdated(snapshot);
					return {
						ok: true,
						data: {
							file: currentDoc.filePath,
							row,
							column,
							previous,
							current: value,
							dirty: true,
						},
					};
				} catch (error) {
					return mapCoreError(error);
				}
			},
			saveFile: async () => {
				if (!currentDoc) {
					return rpcError("NO_FILE_OPEN", "No CSV file is open");
				}

				if (!currentDoc.dirty) {
					return {
						ok: true,
						data: {
							file: currentDoc.filePath,
							dirty: false,
						},
					};
				}

				const saved = await saveCurrentDocument();
				if (!saved) {
					return rpcError("SAVE_FAILED", "Failed to save file");
				}

				return {
					ok: true,
					data: {
						file: currentDoc.filePath,
						dirty: false,
					},
				};
			},
			closeFile: async () => {
				const closed = await closeCurrentDocument();
				if (!closed) {
					return rpcError("CLOSE_CANCELLED", "Close cancelled");
				}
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
			getAppSettings: async () => {
				try {
					return { ok: true, data: await getAppSettings() };
				} catch (error) {
					return rpcError(
						"SETTINGS_FAILED",
						error instanceof Error ? error.message : "Failed to load settings",
					);
				}
			},
			setAutoUpdate: async ({ enabled }) => {
				try {
					return { ok: true, data: await setAutoUpdateEnabled(enabled) };
				} catch (error) {
					return rpcError(
						"SETTINGS_FAILED",
						error instanceof Error ? error.message : "Failed to save settings",
					);
				}
			},
			checkForUpdates: async () => {
				try {
					return { ok: true, data: await checkForUpdatesNow() };
				} catch (error) {
					return rpcError(
						"UPDATE_FAILED",
						error instanceof Error
							? error.message
							: "Failed to check for updates",
					);
				}
			},
			applyUpdate: async () => {
				try {
					if (!Updater.updateInfo()?.updateReady) {
						return rpcError(
							"UPDATE_NOT_READY",
							"No update is ready to install",
						);
					}
					await applyReadyUpdate();
					return { ok: true, data: {} };
				} catch (error) {
					return rpcError(
						"UPDATE_FAILED",
						error instanceof Error ? error.message : "Failed to apply update",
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

mainWindow.webview.on("dom-ready", () => {
	flushPendingGuiDocument();
});

flushPendingGuiDocument();
await registerApp({ port: attachPort, pid: process.pid });
void maybeCheckForUpdates();

function notifyGuiOpenSettings() {
	getWebviewRpc()?.send.openSettings({});
}

setupApplicationMenu({
	onOpen: openCsvFromDialog,
	onSave: saveCurrentDocument,
	onSaveAs: saveAsCurrentDocument,
	onClose: closeCsvFromMenu,
	onQuit: tryQuit,
	onSettings: () => {
		notifyGuiOpenSettings();
	},
});

Electrobun.events.on("before-quit", async () => {
	if (await shouldApplyUpdateOnQuit()) {
		teardownApplicationMenu();
		await clearSessionsForPid(process.pid);
		await clearApp();
		await applyReadyUpdate();
		return;
	}

	teardownApplicationMenu();
	await clearSessionsForPid(process.pid);
	await clearApp();
});

console.log("csv007 started");
