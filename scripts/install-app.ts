import { access, cp, rm } from "node:fs/promises";
import { homedir, platform } from "node:os";
import path from "node:path";

const BUILD_APP = path.resolve("build/dev-macos-arm64/csv007-dev.app");
const DEST_APP =
	process.env.CSV007_APP_DEST ??
	path.join(homedir(), "Applications", "csv007.app");

async function main(): Promise<void> {
	if (platform() !== "darwin") {
		console.error("install:app is macOS only");
		process.exit(1);
	}

	try {
		await access(BUILD_APP);
	} catch {
		console.error(`Build not found: ${BUILD_APP}`);
		console.error("Run: bun run build");
		process.exit(1);
	}

	await rm(DEST_APP, { recursive: true, force: true });
	await cp(BUILD_APP, DEST_APP, { recursive: true });

	console.log(`Installed ${DEST_APP}`);
}

await main();
