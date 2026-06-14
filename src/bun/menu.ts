import Electrobun, {
	ApplicationMenu,
	GlobalShortcut,
	Utils,
} from "electrobun/bun";

const MENU_OPEN = "open-file";
const MENU_CLOSE = "close-file";
const MENU_SETTINGS = "open-settings";
const SHORTCUT_CLOSE = "Command+W";
const SHORTCUT_QUIT = "Command+Q";
const SHORTCUT_SETTINGS = "Command+,";

export function setupApplicationMenu(handlers: {
	onOpen: () => Promise<void>;
	onClose: () => Promise<void>;
	onSettings: () => void;
}) {
	ApplicationMenu.setApplicationMenu([
		{
			label: "csv007",
			submenu: [
				{ role: "about" },
				{ type: "divider" },
				{ role: "hide" },
				{ role: "hideOthers" },
				{ role: "showAll" },
				{ type: "divider" },
				{
					label: "Settings…",
					action: MENU_SETTINGS,
					accelerator: SHORTCUT_SETTINGS,
				},
				{ type: "divider" },
				{ role: "quit", accelerator: SHORTCUT_QUIT },
			],
		},
		{
			label: "File",
			submenu: [
				{
					label: "Open…",
					action: MENU_OPEN,
					accelerator: "Command+O",
				},
				{
					label: "Close",
					action: MENU_CLOSE,
					accelerator: SHORTCUT_CLOSE,
				},
			],
		},
		{
			label: "Edit",
			submenu: [
				{ role: "undo" },
				{ role: "redo" },
				{ type: "divider" },
				{ role: "cut" },
				{ role: "copy" },
				{ role: "paste" },
				{ role: "selectAll" },
			],
		},
	]);

	Electrobun.events.on("application-menu-clicked", (event) => {
		const action = event.data.action;
		if (action === MENU_OPEN) {
			void handlers.onOpen();
		}
		if (action === MENU_CLOSE) {
			void handlers.onClose();
		}
		if (action === MENU_SETTINGS) {
			handlers.onSettings();
		}
	});

	// Webview focus can swallow menu accelerators — register globals too.
	GlobalShortcut.register(SHORTCUT_CLOSE, () => {
		void handlers.onClose();
	});
	GlobalShortcut.register(SHORTCUT_SETTINGS, () => {
		handlers.onSettings();
	});
	GlobalShortcut.register(SHORTCUT_QUIT, () => {
		Utils.quit();
	});
}

export function teardownApplicationMenu() {
	GlobalShortcut.unregisterAll();
}

export async function showError(message: string) {
	await Utils.showMessageBox({
		type: "error",
		title: "csv007",
		message,
	});
}
