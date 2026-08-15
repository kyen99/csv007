import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { setCell } from "@/lib/rpc";
import { cn } from "@/lib/utils";

type CsvGridProps = {
	file: string;
	dirty: boolean;
	columns: string[];
	rows: Record<string, string>[];
	rowCount?: number;
	truncated?: boolean;
	onRowsChange: (rows: Record<string, string>[]) => void;
	onDirtyChange?: (dirty: boolean) => void;
};

type ActiveCell = {
	row: number;
	column: string;
};

export function CsvGrid({
	file,
	dirty,
	columns,
	rows,
	rowCount,
	truncated,
	onRowsChange,
	onDirtyChange,
}: CsvGridProps) {
	const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);
	const [draftValue, setDraftValue] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);
	const rowKeysRef = useRef<string[]>([]);
	const rowKeyScopeRef = useRef("");

	const rowKeyScope = `${file}:${rows.length}`;
	if (
		rowKeyScopeRef.current !== rowKeyScope ||
		rowKeysRef.current.length !== rows.length
	) {
		rowKeyScopeRef.current = rowKeyScope;
		rowKeysRef.current = rows.map(() => crypto.randomUUID());
	}
	const rowKeys = rowKeysRef.current;

	useEffect(() => {
		if (activeCell) {
			inputRef.current?.focus();
		}
	}, [activeCell]);

	function startEdit(row: number, column: string) {
		setActiveCell({ row, column });
		setDraftValue(rows[row]?.[column] ?? "");
	}

	async function commitEdit() {
		if (!activeCell) return;

		const { row, column } = activeCell;
		const result = await setCell(row, column, draftValue);

		if (!result.ok) {
			alert(result.error.message);
			setActiveCell(null);
			return;
		}

		const nextRows = rows.map((entry, index) =>
			index === row ? { ...entry, [column]: draftValue } : entry,
		);
		onRowsChange(nextRows);
		onDirtyChange?.(true);
		setActiveCell(null);
	}

	return (
		<div className="flex h-screen flex-col overflow-hidden">
			<div className="border-b px-4 py-2 text-sm text-muted-foreground truncate">
				{dirty ? "• " : ""}
				{file}
			</div>
			{truncated ? (
				<div className="border-b bg-muted/40 px-4 py-2 text-sm text-muted-foreground">
					Showing first {rows.length.toLocaleString()} of{" "}
					{(rowCount ?? rows.length).toLocaleString()} rows. Use the CLI for the
					full file.
				</div>
			) : null}
			<div className="min-h-0 flex-1 overflow-auto px-4 pb-4">
				<table className="w-max min-w-full table-auto caption-bottom text-sm">
					<TableHeader>
						<TableRow>
							<TableHead className="sticky top-0 left-0 z-30 w-12 border-b bg-background">
								#
							</TableHead>
							{columns.map((column) => (
								<TableHead
									key={column}
									className="sticky top-0 z-20 min-w-32 max-w-xs whitespace-nowrap border-b bg-background"
								>
									{column}
								</TableHead>
							))}
						</TableRow>
					</TableHeader>
					<TableBody>
						{rows.map((row, rowIndex) => (
							<TableRow key={rowKeys[rowIndex]}>
								<TableCell className="sticky left-0 z-10 bg-background px-2 text-muted-foreground">
									{rowIndex + 1}
								</TableCell>
								{columns.map((column) => {
									const isEditing =
										activeCell?.row === rowIndex &&
										activeCell.column === column;
									const value = row[column] ?? "";

									return (
										<TableCell key={column} className="min-w-32 max-w-xs p-0">
											<div className="relative h-9">
												<button
													type="button"
													className={cn(
														"block h-9 w-full truncate px-2 text-left text-sm hover:bg-muted/50",
														isEditing && "invisible",
													)}
													tabIndex={isEditing ? -1 : 0}
													onClick={() => startEdit(rowIndex, column)}
												>
													{value}
												</button>
												{isEditing ? (
													<input
														ref={inputRef}
														className="absolute inset-0 z-10 box-border min-w-0 border border-input bg-background px-2 text-sm outline-none ring-1 ring-ring"
														value={draftValue}
														onChange={(event) =>
															setDraftValue(event.target.value)
														}
														onBlur={() => {
															void commitEdit();
														}}
														onKeyDown={(event) => {
															if (event.key === "Enter") {
																event.currentTarget.blur();
															}
															if (event.key === "Escape") {
																setActiveCell(null);
															}
														}}
													/>
												) : null}
											</div>
										</TableCell>
									);
								})}
							</TableRow>
						))}
					</TableBody>
				</table>
			</div>
		</div>
	);
}

export function EmptyState({ onOpen }: { onOpen: () => void }) {
	return (
		<div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
			<h1 className="text-3xl font-bold tracking-tight">csv007</h1>
			<p className="max-w-md text-center text-muted-foreground">
				CSV viewer and editor for humans and AI agents.
			</p>
			<Button onClick={onOpen}>Open CSV</Button>
		</div>
	);
}
