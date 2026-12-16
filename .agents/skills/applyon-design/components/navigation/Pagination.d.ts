export interface PaginationProps {
  page?: number;
  totalPages?: number;
  onChange?: (page: number) => void;
  /** Total item count, shown as "Showing n–n of n" on the left. Omit to hide. */
  totalItems?: number;
  pageSize?: number;
  /** Options for the "rows per page" select, e.g. [10, 25, 50]. Shown only when this and onPageSizeChange are both set. */
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
}
export function Pagination(props: PaginationProps): JSX.Element;
