export interface EmptyStateProps {
  icon?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}
export function EmptyState(props: EmptyStateProps): JSX.Element;
