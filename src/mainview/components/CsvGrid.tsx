import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Table,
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
	onRowsChange,
	onDirtyChange,
}: CsvGridProps) {
	const [activeCell, setActiveCell] = useState<ActiveCell | null>(null);
	const [draftValue, setDraftValue] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);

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
			<div className="min-h-0 flex-1 overflow-auto p-4">
				<Table className="table-fixed">
					<TableHeader>
						<TableRow>
							<TableHead className="w-12">#</TableHead>
							{columns.map((column) => (
								<TableHead key={column} className="max-w-0 truncate">
									{column}
								</TableHead>
							))}
						</TableRow>
					</TableHeader>
					<TableBody>
						{rows.map((row, rowIndex) => (
							<TableRow key={JSON.stringify(row)}>
								<TableCell className="px-2 text-muted-foreground">
									{rowIndex + 1}
								</TableCell>
								{columns.map((column) => {
									const isEditing =
										activeCell?.row === rowIndex &&
										activeCell.column === column;
									const value = row[column] ?? "";

									return (
										<TableCell key={column} className="max-w-0 p-0">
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
				</Table>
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
