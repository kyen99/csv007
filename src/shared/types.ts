export type RpcSuccess<T> = {
	ok: true;
	data: T;
};

export type RpcError = {
	ok: false;
	error: {
		code: string;
		message: string;
	};
};

export type RpcResult<T> = RpcSuccess<T> | RpcError;

export type LoadedCsv = {
	file: string;
	columns: string[];
	rowCount: number;
	rows: Record<string, string>[];
	dirty: boolean;
	truncated?: boolean;
};

export type SetCellResult = {
	file: string;
	row: number;
	column: string;
	previous: string;
	current: string;
	dirty: boolean;
};

export type SaveFileResult = {
	file: string;
	dirty: boolean;
};

export type OpenFileStatus = {
	file: string;
	dirty: boolean;
	rowCount: number;
	columns: string[];
};

export type StatusResult = {
	running: boolean;
	pid?: number;
	port?: number;
	openFile: OpenFileStatus | null;
};

export type OpenFileDialogResult = {
	cancelled: boolean;
	file?: string;
};

export type AgentSkillTarget = {
	id: string;
	label: string;
	path: string;
	detected: boolean;
	installed: boolean;
};

export type AgentSkillInstallResult = {
	installed: string[];
	errors: { id: string; message: string }[];
};

export type AppSettings = {
	version: string;
	autoUpdate: boolean;
	updateAvailable: boolean;
	updateReady: boolean;
	availableVersion: string | null;
};
