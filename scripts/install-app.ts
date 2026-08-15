import { access, cp, rm } from "node:fs/promises";
import { homedir, platform } from "node:os";
import path from "node:path";

const BUILD_APP_CANDIDATES = [
	path.resolve("build/production-macos-arm64/csv007.app"),
	path.resolve("build/stable-macos-arm64/csv007.app"),
	path.resolve("build/dev-macos-arm64/csv007.app"),
	path.resolve("build/dev-macos-arm64/csv007-dev.app"),
];
const DEST_APP =
	process.env.CSV007_APP_DEST ??
	path.join(homedir(), "Applications", "csv007.app");

async function main(): Promise<void> {
	if (platform() !== "darwin") {
		console.error("install:app is macOS only");
		process.exit(1);
	}

	let buildApp: string | undefined;
	for (const candidate of BUILD_APP_CANDIDATES) {
		try {
			await access(candidate);
			buildApp = candidate;
			break;
		} catch {
			// Try the next build layout.
		}
	}

	if (!buildApp) {
		console.error(
			`Build not found. Tried:\n${BUILD_APP_CANDIDATES.join("\n")}`,
		);
		console.error("Run: bun run build");
		process.exit(1);
	}

	await rm(DEST_APP, { recursive: true, force: true });
	await cp(buildApp, DEST_APP, { recursive: true });

	console.log(`Installed ${DEST_APP}`);
}

await main();
