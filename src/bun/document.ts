import path from "node:path";
import { Utils } from "electrobun/bun";
import { type CsvDocument, saveCsvFile } from "../core";
import type { LoadedCsv } from "../shared/types";

export function docSnapshot(doc: CsvDocument): LoadedCsv {
	return {
		file: doc.filePath,
		columns: doc.columns,
		rowCount: doc.rows.length,
		rows: doc.rows,
		dirty: doc.dirty,
	};
}

export type UnsavedChangesAction = "save" | "discard" | "cancel";

export async function promptUnsavedChanges(
	doc: CsvDocument,
): Promise<UnsavedChangesAction> {
	if (!doc.dirty) {
		return "discard";
	}

	const { response } = await Utils.showMessageBox({
		type: "question",
		title: "csv007",
		message: "Do you want to save changes to this document?",
		detail: doc.filePath,
		buttons: ["Save", "Don't Save", "Cancel"],
		defaultId: 0,
		cancelId: 2,
	});

	if (response === 0) {
		return "save";
	}
	if (response === 1) {
		return "discard";
	}
	return "cancel";
}

export async function saveDocument(doc: CsvDocument): Promise<boolean> {
	try {
		await saveCsvFile(doc);
		return true;
	} catch (_error) {
		return false;
	}
}

export async function promptSaveAsPath(
	currentPath: string,
): Promise<string | null> {
	const defaultName = path.basename(currentPath);
	const defaultDir = path.dirname(currentPath);

	const script = `
set defaultDir to POSIX file ${JSON.stringify(defaultDir)}
set savePath to choose file name with prompt "Save As" default name ${JSON.stringify(defaultName)} default location defaultDir
POSIX path of savePath
`;

	const proc = Bun.spawn(["osascript", "-e", script]);
	const exitCode = await proc.exited;
	if (exitCode !== 0) {
		return null;
	}

	const chosen = (await new Response(proc.stdout).text()).trim();
	return chosen.length > 0 ? path.resolve(chosen) : null;
}
