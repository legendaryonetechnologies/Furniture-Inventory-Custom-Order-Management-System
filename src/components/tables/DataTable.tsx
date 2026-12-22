import React, { useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowUpDown, ChevronLeft, ChevronRight, Download, Search } from 'lucide-react';
import { Button, Input } from '@/components/ui/primitives';
import { cn } from '@/utils/cn';
import { downloadCSV } from '@/utils/format';

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
  searchPlaceholder?: string;
  pageSize?: number;
  exportFilename?: string;
  exportHeaders?: string[];
  exportRow?: (row: T) => (string | number)[];
  toolbarExtra?: React.ReactNode;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = 'Search records...',
  pageSize = 12,
  exportFilename,
  exportHeaders,
  exportRow,
  toolbarExtra,
  emptyMessage = 'No matching records found.',
  onRowClick,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const filteredCount = useMemo(() => table.getFilteredRowModel().rows.length, [table, data, globalFilter]);

  const handleExportCsv = () => {
    if (!exportFilename || !exportHeaders || !exportRow) return;
    const rows = table.getFilteredRowModel().rows.map((r) => exportRow(r.original));
    downloadCSV(exportFilename, exportHeaders, rows);
  };

  return (
    <div className="card-surface overflow-hidden">
      <div className="p-3.5 border-b border-[var(--border-color)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9 h-8.5"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {toolbarExtra}
          {exportFilename && exportHeaders && exportRow && (
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5" />
              CSV
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-left border-collapse">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="bg-[var(--bg-surface)]/80 border-b border-[var(--border-color)]">
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  return (
                    <th
                      key={header.id}
                      className={cn(
                        'px-3.5 py-2.5 text-[11.5px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] whitespace-nowrap',
                        canSort && 'cursor-pointer select-none hover:text-[var(--text-primary)]'
                      )}
                      onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                    >
                      <div className="inline-flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {canSort && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                      </div>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[var(--border-color)]">
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-[13px] text-[var(--text-muted)]">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(
                    'transition-colors hover:bg-[var(--bg-surface)]/55',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-3.5 py-2.5 text-[13px] text-[var(--text-primary)] align-middle whitespace-nowrap"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="px-3.5 py-2.5 border-t border-[var(--border-color)] flex items-center justify-between gap-2 text-[12px] text-[var(--text-secondary)] bg-[var(--bg-surface)]/30">
        <span className="tabular-nums">
          {filteredCount} record{filteredCount === 1 ? '' : 's'}
          {table.getPageCount() > 1
            ? ` • Page ${table.getState().pagination.pageIndex + 1} of ${table.getPageCount()}`
            : ''}
        </span>
        {table.getPageCount() > 1 && (
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="xs"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </Button>
            <Button
              variant="outline"
              size="xs"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
