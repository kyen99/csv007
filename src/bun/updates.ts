import { Updater } from "electrobun/bun";
import { readConfig, writeConfig } from "../core/app-registry";
import type { AppSettings } from "../shared/types";

async function isAutoUpdateEnabled(): Promise<boolean> {
	const config = await readConfig();
	return config.autoUpdate !== false;
}

function settingsFromUpdater(
	autoUpdate: boolean,
	update = Updater.updateInfo(),
	version = "",
): AppSettings {
	return {
		version,
		autoUpdate,
		updateAvailable: update?.updateAvailable ?? false,
		updateReady: update?.updateReady ?? false,
		availableVersion:
			update?.updateAvailable && update.version ? update.version : null,
	};
}

export async function getAppSettings(): Promise<AppSettings> {
	const localInfo = await Updater.getLocalInfo();
	const config = await readConfig();
	return settingsFromUpdater(
		config.autoUpdate !== false,
		Updater.updateInfo(),
		localInfo.version,
	);
}

export async function setAutoUpdateEnabled(
	enabled: boolean,
): Promise<AppSettings> {
	await writeConfig({ autoUpdate: enabled });
	if (enabled) {
		void maybeCheckForUpdates();
	}
	return getAppSettings();
}

export async function maybeCheckForUpdates(): Promise<void> {
	if (!(await isAutoUpdateEnabled())) {
		return;
	}

	const localInfo = await Updater.getLocalInfo();
	if (localInfo.channel === "dev") {
		return;
	}

	try {
		const info = await Updater.checkForUpdate();
		if (info.updateAvailable) {
			await Updater.downloadUpdate();
		}
	} catch {
		// ignore network errors during background check
	}
}

export async function checkForUpdatesNow(): Promise<AppSettings> {
	const localInfo = await Updater.getLocalInfo();
	if (localInfo.channel !== "dev") {
		try {
			const info = await Updater.checkForUpdate();
			if (info.updateAvailable) {
				await Updater.downloadUpdate();
			}
		} catch {
			// ignore
		}
	}
	return getAppSettings();
}

export async function applyReadyUpdate(): Promise<void> {
	await Updater.applyUpdate();
}

export async function shouldApplyUpdateOnQuit(): Promise<boolean> {
	if (!(await isAutoUpdateEnabled())) {
		return false;
	}
	return Boolean(Updater.updateInfo()?.updateReady);
}
