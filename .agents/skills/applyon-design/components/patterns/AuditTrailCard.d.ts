import type { AuditTrailEntry } from './AuditTrailDrawer';

export interface AuditTrailCardProps {
  title?: string;
  entries?: AuditTrailEntry[];
  /** Rows shown before the list is truncated. Default 3. */
  maxItems?: number;
  /** Shows the "View All" link and opens the full AuditTrailDrawer when provided. */
  onViewAll?: () => void;
}
export function AuditTrailCard(props: AuditTrailCardProps): JSX.Element;
