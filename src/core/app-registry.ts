import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { SessionEntry } from "./sessions";

export type AppEntry = SessionEntry;

const CSV007_DIR = path.join(homedir(), ".csv007");
const APP_FILE = path.join(CSV007_DIR, "app.json");
const CONFIG_FILE = path.join(CSV007_DIR, "config.json");

export type Csv007Config = {
	appPath?: string;
	autoUpdate?: boolean;
};

function isPidAlive(pid: number): boolean {
	try {
		process.kill(pid, 0);
		return true;
	} catch {
		return false;
	}
}

export async function registerApp(entry: AppEntry): Promise<void> {
	await mkdir(CSV007_DIR, { recursive: true });
	await writeFile(APP_FILE, `${JSON.stringify(entry, null, 2)}\n`);
}

export async function clearApp(quittingPid = process.pid): Promise<void> {
	try {
		const text = await readFile(APP_FILE, "utf8");
		const entry = JSON.parse(text) as AppEntry;
		if (entry?.pid && entry.pid !== quittingPid) {
			return;
		}
		await writeFile(APP_FILE, "{}\n");
	} catch {
		// ignore
	}
}

export async function lookupApp(): Promise<AppEntry | null> {
	try {
		const text = await readFile(APP_FILE, "utf8");
		const entry = JSON.parse(text) as AppEntry;
		if (!entry?.port || !entry?.pid) {
			return null;
		}
		if (!isPidAlive(entry.pid)) {
			return null;
		}
		return entry;
	} catch {
		return null;
	}
}

export async function waitForApp(timeoutMs: number): Promise<AppEntry | null> {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		const app = await lookupApp();
		if (app) {
			return app;
		}
		await Bun.sleep(250);
	}
	return null;
}

export async function readConfig(): Promise<Csv007Config> {
	try {
		const text = await readFile(CONFIG_FILE, "utf8");
		return { autoUpdate: true, ...(JSON.parse(text) as Csv007Config) };
	} catch {
		return { autoUpdate: true };
	}
}

export async function writeConfig(
	patch: Partial<Csv007Config>,
): Promise<Csv007Config> {
	const next = { ...(await readConfig()), ...patch };
	await mkdir(CSV007_DIR, { recursive: true });
	await writeFile(CONFIG_FILE, `${JSON.stringify(next, null, 2)}\n`);
	return next;
}

export async function resolveDefaultAppPath(): Promise<string | null> {
	const config = await readConfig();
	if (config.appPath) {
		try {
			await access(config.appPath);
			return config.appPath;
		} catch {
			return null;
		}
	}

	const candidates = [
		path.join(homedir(), "Applications", "csv007.app"),
		path.resolve(process.cwd(), "build/dev-macos-arm64/csv007-dev.app"),
		path.resolve(import.meta.dir, "../../build/dev-macos-arm64/csv007-dev.app"),
	];

	for (const candidate of candidates) {
		try {
			await access(candidate);
			return candidate;
		} catch {
			// try next
		}
	}

	return null;
}
