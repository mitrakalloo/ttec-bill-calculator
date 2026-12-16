export interface DataTableColumn<T = any> {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}
export interface DataTableProps<T = any> {
  columns?: DataTableColumn<T>[];
  rows?: T[];
  getRowId?: (row: T) => string | number;
  selectable?: boolean;
  selected?: (string | number)[];
  onSelectChange?: (ids: (string | number)[]) => void;
  sortKey?: string;
  sortDir?: 'asc' | 'desc';
  onSortChange?: (key: string, dir: 'asc' | 'desc') => void;
  emptyState?: React.ReactNode;
  footer?: React.ReactNode;
  frozenFirstColumn?: boolean;
}
export function DataTable<T = any>(props: DataTableProps<T>): JSX.Element;
