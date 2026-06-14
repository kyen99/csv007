import { lookupSession, unregisterSession } from "../core/sessions";
import type { RpcResult } from "../shared/types";
import type { ParsedArgs } from "./args";
import { resolveFilePath, runCommand } from "./commands";

export async function tryAttachCommand(
	args: ParsedArgs,
): Promise<RpcResult<unknown> | null> {
	if (!args.file || !args.command) {
		return null;
	}

	const filePath = resolveFilePath(args.file);
	const session = await lookupSession(filePath);
	if (!session) {
		return null;
	}

	try {
		const response = await fetch(`http://127.0.0.1:${session.port}/cli`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ ...args, file: filePath }),
		});

		if (!response.ok) {
			return null;
		}

		return (await response.json()) as RpcResult<unknown>;
	} catch {
		await unregisterSession(filePath);
		return null;
	}
}

export { resolveFilePath, runCommand };
