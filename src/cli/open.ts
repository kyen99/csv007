import { spawn } from "node:child_process";
import { access } from "node:fs/promises";
import {
	lookupApp,
	readConfig,
	resolveDefaultAppPath,
	waitForApp,
} from "../core/app-registry";
import type { RpcResult } from "../shared/types";
import type { ErrorCode } from "./output";

function rpcError(code: ErrorCode, message: string): RpcResult<never> {
	return { ok: false, error: { code, message } };
}

async function postOpen(
	port: number,
	filePath: string,
): Promise<RpcResult<unknown>> {
	const response = await fetch(`http://127.0.0.1:${port}/cli`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ command: "open", file: filePath }),
	});

	if (!response.ok) {
		return rpcError("OPEN_FAILED", "Attach server rejected open request");
	}

	return (await response.json()) as RpcResult<unknown>;
}

async function spawnApp(appPath: string): Promise<void> {
	await new Promise<void>((resolve, reject) => {
		const child = spawn("open", ["-a", appPath], {
			detached: true,
			stdio: "ignore",
		});
		child.on("error", reject);
		child.on("spawn", () => {
			child.unref();
			resolve();
		});
	});
}

export async function runOpenCommand(
	filePath: string,
): Promise<RpcResult<unknown>> {
	try {
		await access(filePath);
	} catch {
		return rpcError("FILE_NOT_FOUND", `File not found: ${filePath}`);
	}

	let app = await lookupApp();
	if (!app) {
		const config = await readConfig();
		const appPath = config.appPath ?? (await resolveDefaultAppPath());
		if (!appPath) {
			return rpcError(
				"APP_NOT_FOUND",
				"csv007.app not found. Build with `bun run build` or set appPath in ~/.csv007/config.json",
			);
		}

		try {
			await spawnApp(appPath);
		} catch (error) {
			const message =
				error instanceof Error ? error.message : "Failed to launch csv007.app";
			return rpcError("SPAWN_FAILED", message);
		}

		app = await waitForApp(60_000);
		if (!app) {
			return rpcError(
				"SPAWN_FAILED",
				"csv007.app did not register within 60 seconds",
			);
		}
	}

	return postOpen(app.port, filePath);
}
