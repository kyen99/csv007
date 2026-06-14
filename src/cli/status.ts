import { lookupApp } from "../core/app-registry";
import type { RpcResult, StatusResult } from "../shared/types";

function rpcError(code: "ATTACH_FAILED", message: string): RpcResult<never> {
	return { ok: false, error: { code, message } };
}

export async function runStatusCommand(): Promise<RpcResult<StatusResult>> {
	const app = await lookupApp();
	if (!app) {
		return {
			ok: true,
			data: { running: false, openFile: null },
		};
	}

	try {
		const response = await fetch(`http://127.0.0.1:${app.port}/cli`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ command: "status" }),
		});

		if (!response.ok) {
			return rpcError("ATTACH_FAILED", "Attach server rejected status request");
		}

		const result = (await response.json()) as RpcResult<{
			openFile: StatusResult["openFile"];
		}>;

		if (!result.ok) {
			return rpcError(
				"ATTACH_FAILED",
				result.error.message ?? "Status request failed",
			);
		}

		return {
			ok: true,
			data: {
				running: true,
				pid: app.pid,
				port: app.port,
				openFile: result.data.openFile,
			},
		};
	} catch (error) {
		const message =
			error instanceof Error ? error.message : "Failed to reach attach server";
		return rpcError("ATTACH_FAILED", message);
	}
}
