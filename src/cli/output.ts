export type ErrorCode =
	| "FILE_NOT_FOUND"
	| "PARSE_ERROR"
	| "INVALID_ARGS"
	| "UNKNOWN_COMMAND"
	| "INVALID_CELL"
	| "INVALID_VALUES"
	| "ATTACH_MISMATCH"
	| "NO_FILE_OPEN"
	| "APP_NOT_FOUND"
	| "SPAWN_FAILED"
	| "OPEN_FAILED"
	| "ATTACH_FAILED";

export function printSuccess(data: unknown): void {
	console.log(JSON.stringify({ ok: true, data }, null, 2));
}

export function printError(code: ErrorCode, message: string): void {
	console.log(JSON.stringify({ ok: false, error: { code, message } }, null, 2));
}
