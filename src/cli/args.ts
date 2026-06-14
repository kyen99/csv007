export type ParsedArgs = {
	command: string | null;
	file: string | null;
	header: boolean;
	limit: number | undefined;
	offset: number | undefined;
	row: number | undefined;
	column: string | null;
	value: string | null;
	values: string | null;
};

const USAGE =
	"Usage: csv007 <command> [--file <path>] [flags]\nCommands: status, schema, rows, get, set, add-row, delete-row, save, open";

export function parseArgs(argv: string[]): ParsedArgs {
	let command: string | null = null;
	let file: string | null = null;
	let header = true;
	let limit: number | undefined;
	let offset: number | undefined;
	let row: number | undefined;
	let column: string | null = null;
	let value: string | null = null;
	let values: string | null = null;

	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];

		if (arg === "--file") {
			file = argv[++i] ?? null;
			continue;
		}

		if (arg === "--no-header") {
			header = false;
			continue;
		}

		if (arg === "--limit") {
			const next = argv[++i];
			limit = next ? Number(next) : Number.NaN;
			continue;
		}

		if (arg === "--offset") {
			const next = argv[++i];
			offset = next ? Number(next) : Number.NaN;
			continue;
		}

		if (arg === "--row") {
			const next = argv[++i];
			row = next ? Number(next) : Number.NaN;
			continue;
		}

		if (arg === "--column") {
			column = argv[++i] ?? null;
			continue;
		}

		if (arg === "--value") {
			value = argv[++i] ?? null;
			continue;
		}

		if (arg === "--values") {
			values = argv[++i] ?? null;
			continue;
		}

		if (!arg.startsWith("-") && command === null) {
			command = arg;
		}
	}

	return {
		command,
		file,
		header,
		limit,
		offset,
		row,
		column,
		value,
		values,
	};
}

export function validateArgs(args: ParsedArgs): string | null {
	if (!args.command) {
		return `Missing command. ${USAGE}`;
	}

	if (!args.file && args.command !== "status") {
		return "Missing required flag: --file";
	}

	if (args.limit !== undefined && Number.isNaN(args.limit)) {
		return "Invalid --limit value";
	}

	if (args.offset !== undefined && Number.isNaN(args.offset)) {
		return "Invalid --offset value";
	}

	if (args.row !== undefined && Number.isNaN(args.row)) {
		return "Invalid --row value";
	}

	return validateCommandArgs(args.command, args);
}

function validateCommandArgs(command: string, args: ParsedArgs): string | null {
	switch (command) {
		case "status":
		case "schema":
		case "rows":
		case "open":
		case "save":
			return null;
		case "get":
			if (args.row === undefined) return "get requires --row";
			if (!args.column) return "get requires --column";
			return null;
		case "set":
			if (args.row === undefined) return "set requires --row";
			if (!args.column) return "set requires --column";
			if (args.value === null) return "set requires --value";
			return null;
		case "add-row":
			if (!args.values) return "add-row requires --values";
			return null;
		case "delete-row":
			if (args.row === undefined) return "delete-row requires --row";
			return null;
		default:
			return null;
	}
}

export { USAGE };
