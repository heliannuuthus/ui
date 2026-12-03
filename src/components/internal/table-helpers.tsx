import type * as React from 'react';
import type { ColumnDef as TanStackColumnDef } from '@tanstack/react-table';
import { ChevronRightIcon } from 'lucide-react';

import { cn } from '../../lib/utils';
import type {
  ControlledValueProps,
  NativeElementProps,
  SemanticSlotClasses,
  SemanticSlotStyles,
  SemanticStyleProps,
} from '../../types/props';
import type { PaginationProps } from '../pagination';
import type {
  TableCellAlign,
  TableCellFixed,
  TableEllipsis,
} from './table-primitive';

interface TableExpandButtonProps extends NativeElementProps<
  'button',
  'aria-expanded'
> {
  expanded: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}

interface TableExpandedRowProps extends NativeElementProps<'tr', 'children'> {
  children: React.ReactNode;
  colSpan: number;
}

const TableExpandButton = ({
  'aria-label': ariaLabel,
  children,
  className,
  expanded,
  onClick,
  onExpandedChange,
  ...props
}: TableExpandButtonProps) => (
  <button
    type="button"
    aria-expanded={expanded}
    aria-label={ariaLabel ?? (expanded ? '收起行' : '展开行')}
    data-slot="table-expand-button"
    data-state={expanded ? 'expanded' : 'collapsed'}
    className={cn(
      'inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30',
      className
    )}
    onClick={(event) => {
      onClick?.(event);
      if (!event.defaultPrevented) onExpandedChange?.(!expanded);
    }}
    {...props}
  >
    {children ?? (
      <ChevronRightIcon
        aria-hidden="true"
        className={cn(
          'size-4 transition-transform duration-200 motion-reduce:transition-none',
          expanded && 'rotate-90'
        )}
      />
    )}
  </button>
);

const TableExpandedRow = ({
  children,
  className,
  colSpan,
  ...props
}: TableExpandedRowProps) => (
  <tr
    data-slot="table-expanded-row"
    className={cn('border-b', className)}
    {...props}
  >
    <td
      colSpan={colSpan}
      data-slot="table-expanded-cell"
      className="bg-muted/35 p-4 whitespace-normal text-muted-foreground"
    >
      {children}
    </td>
  </tr>
);

type TableColumnAccessor<TData> =
  Extract<keyof TData, string> | ((row: TData) => unknown);

type TableRender<TData> = (
  value: unknown,
  row: TData,
  index: number
) => React.ReactNode;

interface TableColumnClasses<TData> {
  cell?: string | ((row: TData, index: number) => string | undefined);
  header?: string;
}

interface TableColumnStyles<TData> {
  cell?:
    | React.CSSProperties
    | ((row: TData, index: number) => React.CSSProperties | undefined);
  header?: React.CSSProperties;
}

interface TableColumn<TData> {
  accessor?: TableColumnAccessor<TData>;
  align?: TableCellAlign;
  classes?: TableColumnClasses<TData>;
  columns?: TableColumn<TData>[];
  ellipsis?: TableEllipsis;
  fixed?: TableCellFixed;
  header: React.ReactNode;
  key?: string;
  render?: TableRender<TData>;
  sortable?: boolean | ((a: TData, b: TData) => number);
  styles?: TableColumnStyles<TData>;
  width?: number;
}

type TableSortOrder = 'ascending' | 'descending';

interface TableSortState {
  column: string;
  order: TableSortOrder;
}

interface TableSortingProps extends ControlledValueProps<TableSortState | null> {
  mode?: 'client' | 'manual';
}

interface TableSearchProps<TData> extends ControlledValueProps<string> {
  'aria-label'?: string;
  columns?: string[];
  mode?: 'client' | 'manual';
  placeholder?: string;
  predicate?: (row: TData, query: string) => boolean;
}

interface TableExpandLabels<TData> {
  collapse?: (row: TData, index: number) => string;
  expand?: (row: TData, index: number) => string;
}

interface TableExpandableProps<TData> extends ControlledValueProps<
  React.Key[]
> {
  canExpand?: (row: TData, index: number) => boolean;
  className?: string;
  header?: React.ReactNode;
  labels?: TableExpandLabels<TData>;
  render: (row: TData, index: number) => React.ReactNode;
  style?: React.CSSProperties;
}

interface TableSelectionLabels<TData> {
  all?: (rows: readonly TData[]) => string;
  item?: (row: TData, index: number) => string;
}

interface TableSelectionProps<TData> {
  className?: string;
  defaultValue?: React.Key[];
  disabled?: (row: TData, index: number) => boolean;
  header?: React.ReactNode;
  labels?: TableSelectionLabels<TData>;
  onChange?: (keys: React.Key[], rows: readonly TData[]) => void;
  style?: React.CSSProperties;
  value?: React.Key[];
}

interface TablePaginationBaseProps extends Pick<
  PaginationProps,
  'labels' | 'className' | 'next' | 'previous' | 'siblings'
> {
  page?: number;
  defaultPage?: number;
  onChange?: (page: number, pageSize: number) => void;
  limit?: PaginationProps['limit'];
  summary?:
    | boolean
    | ((total: number, page: number, pageCount: number) => React.ReactNode);
}

type TablePaginationProps = TablePaginationBaseProps &
  ({ mode?: 'client'; total?: never } | { mode: 'manual'; total: number });

interface TableVirtualProps {
  maxHeight?: number | string;
  overscan?: number;
  rowHeight?: number;
}

type TableSemanticSlot =
  | 'toolbar'
  | 'container'
  | 'table'
  | 'header'
  | 'body'
  | 'footer'
  | 'state'
  | 'pagination';

type TableClasses = SemanticSlotClasses<TableSemanticSlot>;
type TableStyles = SemanticSlotStyles<TableSemanticSlot>;

interface TableBaseProps<TData>
  extends
    NativeElementProps<'div', 'children'>,
    SemanticStyleProps<TableSemanticSlot> {
  columns: TableColumn<TData>[];
  data: readonly TData[];
  footer?:
    React.ReactNode | ((visibleRows: readonly TData[]) => React.ReactNode);
  loading?: boolean;
  pagination?: false | TablePaginationProps;
  rowKey?:
    Extract<keyof TData, string> | ((row: TData, index: number) => React.Key);
  rowProps?: (
    row: TData,
    index: number
  ) => NativeElementProps<'tr', 'children'>;
  selection?: TableSelectionProps<TData>;
  search?: false | TableSearchProps<TData>;
  showHeader?: boolean;
  sorting?: false | TableSortingProps;
}

type TableProps<TData> = TableBaseProps<TData> &
  (
    | {
        expandable?: TableExpandableProps<TData>;
        virtual?: false | undefined;
      }
    | {
        expandable?: never;
        virtual: true | TableVirtualProps;
      }
  );

interface InternalColumnMeta<TData> {
  column: TableColumn<TData>;
  offset?: number;
}

const SELECTION_COLUMN_WIDTH = 44;
const EXPANSION_COLUMN_WIDTH = 48;

const resolveColumnKey = <TData,>(
  column: TableColumn<TData>,
  path: number[]
) => {
  if (column.key) return column.key;
  if (typeof column.accessor === 'string') return column.accessor;

  return `column-${path.join('-')}`;
};

const readColumnValue = <TData,>(column: TableColumn<TData>, row: TData) => {
  if (typeof column.accessor === 'function') return column.accessor(row);
  if (typeof column.accessor === 'string') return row[column.accessor];
  return undefined;
};

const flattenColumns = <TData,>(columns: TableColumn<TData>[]) => {
  const flattened: Array<{ column: TableColumn<TData>; key: string }> = [];

  const visit = (items: TableColumn<TData>[], parentPath: number[] = []) => {
    items.forEach((column, index) => {
      const path = [...parentPath, index];
      if (column.columns?.length) {
        visit(column.columns, path);
      } else {
        flattened.push({ column, key: resolveColumnKey(column, path) });
      }
    });
  };

  visit(columns);
  return flattened;
};

const getFixedOffsets = <TData,>(
  columns: TableColumn<TData>[],
  leadingWidth: number,
  automaticColumnWidths: ReadonlyMap<string, number>
) => {
  const leaves = flattenColumns(columns);
  const offsets = new Map<string, number>();
  let startOffset = leadingWidth;

  for (const { column, key } of leaves) {
    if (column.fixed !== 'start') continue;
    offsets.set(key, startOffset);
    startOffset += column.width ?? automaticColumnWidths.get(key) ?? 160;
  }

  let endOffset = 0;
  for (const { column, key } of [...leaves].reverse()) {
    if (column.fixed !== 'end') continue;
    offsets.set(key, endOffset);
    endOffset += column.width ?? automaticColumnWidths.get(key) ?? 160;
  }

  return offsets;
};

const resolveColumns = <TData,>(
  columns: TableColumn<TData>[],
  fixedOffsets: Map<string, number>,
  parentPath: number[] = []
): TanStackColumnDef<TData>[] => {
  return columns.map((column, index) => {
    const path = [...parentPath, index];
    const key = resolveColumnKey(column, path);
    const sorter = column.sortable;
    const children = column.columns?.length
      ? resolveColumns(column.columns, fixedOffsets, path)
      : undefined;

    return {
      id: key,
      header: column.header,
      ...(children
        ? { columns: children }
        : {
            accessorFn: (row: TData) => readColumnValue(column, row),
            enableSorting: column.sortable !== false && column.sortable != null,
            sortingFn:
              typeof sorter === 'function'
                ? (rowA, rowB) => sorter(rowA.original, rowB.original)
                : 'auto',
          }),
      meta: {
        column,
        offset: fixedOffsets.get(key),
      } as InternalColumnMeta<TData>,
    } as TanStackColumnDef<TData>;
  });
};

export {
  EXPANSION_COLUMN_WIDTH,
  SELECTION_COLUMN_WIDTH,
  TableExpandButton,
  TableExpandedRow,
  flattenColumns,
  getFixedOffsets,
  readColumnValue,
  resolveColumnKey,
  resolveColumns,
  type InternalColumnMeta,
  type TableClasses,
  type TableColumn,
  type TableColumnAccessor,
  type TableColumnClasses,
  type TableColumnStyles,
  type TableExpandLabels,
  type TableExpandableProps,
  type TablePaginationProps,
  type TableProps,
  type TableRender,
  type TableSearchProps,
  type TableSelectionLabels,
  type TableSelectionProps,
  type TableSemanticSlot,
  type TableSortOrder,
  type TableSortState,
  type TableSortingProps,
  type TableStyles,
  type TableVirtualProps,
};
