import type { CsvRpcType } from "@shared/rpc";
import type { LoadedCsv } from "@shared/types";
import { Electroview } from "electrobun/view";

type DocumentUpdatedListener = (doc: LoadedCsv) => void;
type DocumentOpenedListener = (doc: LoadedCsv) => void;
type DocumentClosedListener = () => void;
type OpenSettingsListener = () => void;

const documentUpdatedListeners = new Set<DocumentUpdatedListener>();
const documentOpenedListeners = new Set<DocumentOpenedListener>();
const documentClosedListeners = new Set<DocumentClosedListener>();
const openSettingsListeners = new Set<OpenSettingsListener>();

export function onDocumentUpdated(
	listener: DocumentUpdatedListener,
): () => void {
	documentUpdatedListeners.add(listener);
	return () => documentUpdatedListeners.delete(listener);
}

export function onDocumentOpened(listener: DocumentOpenedListener): () => void {
	documentOpenedListeners.add(listener);
	return () => documentOpenedListeners.delete(listener);
}

export function onDocumentClosed(listener: DocumentClosedListener): () => void {
	documentClosedListeners.add(listener);
	return () => documentClosedListeners.delete(listener);
}

export function onOpenSettings(listener: OpenSettingsListener): () => void {
	openSettingsListeners.add(listener);
	return () => openSettingsListeners.delete(listener);
}

export const appRpc = Electroview.defineRPC<CsvRpcType>({
	// Default RPC timeout is 1s — too short for native file dialogs.
	maxRequestTime: 120_000,
	handlers: {
		requests: {},
		messages: {
			documentUpdated: (data) => {
				for (const listener of documentUpdatedListeners) {
					listener(data);
				}
			},
			documentOpened: (data) => {
				for (const listener of documentOpenedListeners) {
					listener(data);
				}
			},
			documentClosed: () => {
				for (const listener of documentClosedListeners) {
					listener();
				}
			},
			openSettings: () => {
				for (const listener of openSettingsListeners) {
					listener();
				}
			},
		},
	},
});

export const electroview = new Electroview({ rpc: appRpc });
