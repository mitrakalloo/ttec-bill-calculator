export interface AuditTrailEntry {
  id: string;
  /** Preformatted timestamp string, e.g. "Aug 20, 2026 · 4:12 PM". */
  timestamp: string;
  /** Sortable date (ISO string or epoch ms). Enables the date filter and most-recent-first sort. */
  date?: string | number;
  /** What changed, verb-first, e.g. "Updated borrower income from $68,000 to $71,500". */
  description: string;
  actor: string;
  role?: string;
  /** lucide-static icon name for the row marker. Default "pencil". */
  icon?: string;
}
export interface AuditTrailDrawerProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  /** The record this history belongs to, shown under the title, e.g. "Loan #48213". */
  record?: string;
  position?: 'left' | 'right';
  size?: 'narrow' | 'medium' | 'wide';
  entries?: AuditTrailEntry[];
  /** Entries shown per page. */
  pageSize?: number; // default 10
  /** Shows an "Export CSV" action in the drawer footer when provided. */
  onExport?: () => void;
}
export function AuditTrailDrawer(props: AuditTrailDrawerProps): JSX.Element | null;
