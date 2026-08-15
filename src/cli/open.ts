import { spawn } from "node:child_process";
import { access } from "node:fs/promises";
import path from "node:path";
import {
	lookupApp,
	readConfig,
	resolveDefaultAppPath,
	waitForApp,
} from "../core/app-registry";
import { waitForSession } from "../core/sessions";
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

async function launchApp(appPath: string, filePath: string): Promise<void> {
	await new Promise<void>((resolve, reject) => {
		const child = spawn("open", ["-a", appPath, filePath], {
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
	const resolvedPath = path.resolve(filePath);

	try {
		await access(resolvedPath);
	} catch {
		return rpcError("FILE_NOT_FOUND", `File not found: ${resolvedPath}`);
	}

	let app = await lookupApp();
	if (app) {
		return postOpen(app.port, resolvedPath);
	}

	const config = await readConfig();
	const appPath = config.appPath ?? (await resolveDefaultAppPath());
	if (!appPath) {
		return rpcError(
			"APP_NOT_FOUND",
			"csv007.app not found. Build with `bun run build` or set appPath in ~/.csv007/config.json",
		);
	}

	try {
		await launchApp(appPath, resolvedPath);
	} catch (error) {
		const message =
			error instanceof Error ? error.message : "Failed to launch csv007.app";
		return rpcError("SPAWN_FAILED", message);
	}

	app = await waitForApp(15_000);
	if (app) {
		return postOpen(app.port, resolvedPath);
	}

	const session = await waitForSession(resolvedPath, 10_000);
	if (session) {
		return postOpen(session.port, resolvedPath);
	}

	return rpcError(
		"SPAWN_FAILED",
		"csv007 did not open the file within 25 seconds",
	);
}
