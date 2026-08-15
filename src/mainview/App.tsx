import type { LoadedCsv } from "@shared/rpc";
import { useEffect, useState } from "react";
import { CsvGrid, EmptyState } from "@/components/CsvGrid";
import { SettingsPage } from "@/components/SettingsPage";
import {
	onDocumentClosed,
	onDocumentOpened,
	onDocumentUpdated,
	onOpenSettings,
} from "@/lib/electroview";
import { getOpenDocument, loadFile, openFileDialog } from "@/lib/rpc";

type View = "csv" | "settings";

export default function App() {
	const [view, setView] = useState<View>("csv");
	const [document, setDocument] = useState<LoadedCsv | null>(null);

	useEffect(() => {
		void getOpenDocument().then((result) => {
			if (result.ok && result.data) {
				setView("csv");
				setDocument(result.data);
			}
		});

		const unsubUpdated = onDocumentUpdated((updated) => {
			setDocument((current) =>
				current?.file === updated.file ? updated : current,
			);
		});
		const unsubOpened = onDocumentOpened((opened) => {
			setView("csv");
			setDocument(opened);
		});
		const unsubClosed = onDocumentClosed(() => {
			setDocument(null);
		});
		const unsubSettings = onOpenSettings(() => {
			setView("settings");
		});

		return () => {
			unsubUpdated();
			unsubOpened();
			unsubClosed();
			unsubSettings();
		};
	}, []);

	useEffect(() => {
		if (document) {
			return;
		}

		const poll = window.setInterval(() => {
			void getOpenDocument().then((result) => {
				if (result.ok && result.data) {
					setView("csv");
					setDocument(result.data);
				}
			});
		}, 1000);

		return () => window.clearInterval(poll);
	}, [document]);

	async function handleOpen() {
		try {
			const dialog = await openFileDialog();
			if (!dialog.ok) {
				alert(dialog.error.message);
				return;
			}
			if (dialog.data.cancelled || !dialog.data.file) {
				return;
			}

			const loaded = await loadFile(dialog.data.file);
			if (!loaded.ok) {
				alert(loaded.error.message);
				return;
			}

			setDocument(loaded.data);
		} catch (error) {
			alert(error instanceof Error ? error.message : "Failed to open file");
		}
	}

	if (view === "settings") {
		return (
			<div className="h-full">
				<SettingsPage onBack={() => setView("csv")} />
			</div>
		);
	}

	if (!document) {
		return <EmptyState onOpen={() => void handleOpen()} />;
	}

	return (
		<CsvGrid
			file={document.file}
			dirty={document.dirty}
			columns={document.columns}
			rows={document.rows}
			rowCount={document.rowCount}
			truncated={document.truncated}
			onRowsChange={(rows) =>
				setDocument((current: LoadedCsv | null) =>
					current ? { ...current, rows } : current,
				)
			}
			onDirtyChange={(dirty) =>
				setDocument((current: LoadedCsv | null) =>
					current ? { ...current, dirty } : current,
				)
			}
		/>
	);
}
