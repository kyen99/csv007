import { parseArgs, validateArgs } from "./args";
import { resolveFilePath, runCommand, tryAttachCommand } from "./attach";
import { runOpenCommand } from "./open";
import { printError, printSuccess } from "./output";
import { runStatusCommand } from "./status";

async function main(): Promise<number> {
	const args = parseArgs(process.argv.slice(2));
	const validationError = validateArgs(args);

	if (validationError) {
		printError("INVALID_ARGS", validationError);
		return 1;
	}

	if (args.file) {
		args.file = resolveFilePath(args.file);
	}

	if (args.command === "status") {
		const result = await runStatusCommand();
		if (result.ok) {
			printSuccess(result.data);
			return 0;
		}
		printError(
			result.error.code as Parameters<typeof printError>[0],
			result.error.message,
		);
		return 1;
	}

	if (args.command === "open") {
		if (!args.file) {
			printError("INVALID_ARGS", "open requires --file");
			return 1;
		}
		const result = await runOpenCommand(args.file);
		if (result.ok) {
			printSuccess(result.data);
			return 0;
		}
		printError(
			result.error.code as Parameters<typeof printError>[0],
			result.error.message,
		);
		return 1;
	}

	const attachResult = await tryAttachCommand(args);
	const result = attachResult ?? (await runCommand(args));

	if (result.ok) {
		printSuccess(result.data);
		return 0;
	}

	printError(
		result.error.code as Parameters<typeof printError>[0],
		result.error.message,
	);
	return 1;
}

const exitCode = await main();
process.exit(exitCode);
