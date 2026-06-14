import type { CsvDocument, CsvSchema } from "./types";

export function getSchema(doc: CsvDocument): CsvSchema {
	return {
		columns: doc.columns,
		rowCount: doc.rows.length,
	};
}
