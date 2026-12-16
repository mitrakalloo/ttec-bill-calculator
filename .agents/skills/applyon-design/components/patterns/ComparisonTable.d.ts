export interface ComparisonColumn { label: string; highlight?: boolean; }
export interface ComparisonRow { label: string; values: string[]; }
export interface ComparisonTableProps {
  columns?: ComparisonColumn[];
  rows?: ComparisonRow[];
}
export function ComparisonTable(props: ComparisonTableProps): JSX.Element;
