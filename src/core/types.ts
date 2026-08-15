export type CsvRow = {
	row: number;
	values: Record<string, string>;
};

export type CsvDocument = {
	filePath: string;
	header: boolean;
	columns: string[];
	rows: Record<string, string>[];
	dirty: boolean;
	delimiter: string;
};

export type LoadCsvOptions = {
	header?: boolean;
};

export type GetRowsOptions = {
	limit?: number;
	offset?: number;
};

export type CsvSchema = {
	columns: string[];
	rowCount: number;
};
