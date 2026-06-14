import Electrobun, {
	ApplicationMenu,
	GlobalShortcut,
	Utils,
} from "electrobun/bun";

const MENU_OPEN = "open-file";
const MENU_SAVE = "save-file";
const MENU_SAVE_AS = "save-file-as";
const MENU_CLOSE = "close-file";
const MENU_SETTINGS = "open-settings";
const MENU_QUIT = "quit-app";
const SHORTCUT_SAVE = "Command+S";
const SHORTCUT_SAVE_AS = "Command+Shift+S";
const SHORTCUT_CLOSE = "Command+W";
const SHORTCUT_QUIT = "Command+Q";
const SHORTCUT_SETTINGS = "Command+,";

export function setupApplicationMenu(handlers: {
	onOpen: () => Promise<void>;
	onSave: () => Promise<boolean>;
	onSaveAs: () => Promise<boolean>;
	onClose: () => Promise<void>;
	onQuit: () => Promise<void>;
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
				{
					label: "Quit csv007",
					action: MENU_QUIT,
					accelerator: SHORTCUT_QUIT,
				},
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
					label: "Save",
					action: MENU_SAVE,
					accelerator: SHORTCUT_SAVE,
				},
				{
					label: "Save As…",
					action: MENU_SAVE_AS,
					accelerator: SHORTCUT_SAVE_AS,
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
		if (action === MENU_SAVE) {
			void handlers.onSave();
		}
		if (action === MENU_SAVE_AS) {
			void handlers.onSaveAs();
		}
		if (action === MENU_CLOSE) {
			void handlers.onClose();
		}
		if (action === MENU_SETTINGS) {
			handlers.onSettings();
		}
		if (action === MENU_QUIT) {
			void handlers.onQuit();
		}
	});

	GlobalShortcut.register(SHORTCUT_SAVE, () => {
		void handlers.onSave();
	});
	GlobalShortcut.register(SHORTCUT_SAVE_AS, () => {
		void handlers.onSaveAs();
	});
	GlobalShortcut.register(SHORTCUT_CLOSE, () => {
		void handlers.onClose();
	});
	GlobalShortcut.register(SHORTCUT_SETTINGS, () => {
		handlers.onSettings();
	});
	GlobalShortcut.register(SHORTCUT_QUIT, () => {
		void handlers.onQuit();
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
