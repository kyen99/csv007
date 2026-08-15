import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

export type SessionEntry = {
	port: number;
	pid: number;
};

export type SessionRegistry = Record<string, SessionEntry>;

const SESSIONS_DIR = path.join(homedir(), ".csv007");
const SESSIONS_FILE = path.join(SESSIONS_DIR, "sessions.json");

export function normalizeFilePath(filePath: string): string {
	return path.resolve(filePath);
}

async function readRegistry(): Promise<SessionRegistry> {
	try {
		const text = await readFile(SESSIONS_FILE, "utf8");
		return JSON.parse(text) as SessionRegistry;
	} catch {
		return {};
	}
}

async function writeRegistry(registry: SessionRegistry): Promise<void> {
	await mkdir(SESSIONS_DIR, { recursive: true });
	await writeFile(SESSIONS_FILE, `${JSON.stringify(registry, null, 2)}\n`);
}

export async function registerSession(
	filePath: string,
	entry: SessionEntry,
): Promise<void> {
	const registry = await readRegistry();
	registry[normalizeFilePath(filePath)] = entry;
	await writeRegistry(registry);
}

export async function unregisterSession(filePath: string): Promise<void> {
	const key = normalizeFilePath(filePath);
	const registry = await readRegistry();
	if (!(key in registry)) return;
	delete registry[key];
	await writeRegistry(registry);
}

export async function lookupSession(
	filePath: string,
): Promise<SessionEntry | null> {
	const registry = await readRegistry();
	const entry = registry[normalizeFilePath(filePath)];
	if (!entry) {
		return null;
	}
	try {
		process.kill(entry.pid, 0);
		return entry;
	} catch {
		return null;
	}
}

export async function waitForSession(
	filePath: string,
	timeoutMs: number,
): Promise<SessionEntry | null> {
	const deadline = Date.now() + timeoutMs;
	const key = normalizeFilePath(filePath);
	while (Date.now() < deadline) {
		const registry = await readRegistry();
		const entry = registry[key];
		if (entry) {
			try {
				process.kill(entry.pid, 0);
				return entry;
			} catch {
				// stale entry
			}
		}
		await Bun.sleep(250);
	}
	return null;
}

export async function clearSessionsForPid(pid: number): Promise<void> {
	const registry = await readRegistry();
	let changed = false;

	for (const [filePath, entry] of Object.entries(registry)) {
		if (entry.pid === pid) {
			delete registry[filePath];
			changed = true;
		}
	}

	if (changed) {
		await writeRegistry(registry);
	}
}
