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
};

export type SetCellResult = {
	file: string;
	row: number;
	column: string;
	previous: string;
	current: string;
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
