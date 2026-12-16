export interface StackedListBadge { label: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'; }
export interface StackedListItem {
  icon?: string;
  title: string;
  refNumber?: string;
  phone?: string;
  subinfo?: string;
  timestamp?: string;
  badges?: StackedListBadge[];
}
export interface StackedListProps {
  items?: StackedListItem[];
  showBadges?: boolean;
  showIcons?: boolean;
  selectedId?: string | number;
  getId?: (item: StackedListItem) => string | number;
  /** Drops the outer border/radius, keeping only the between-item dividers. Use when nesting inside another bordered container. */
  bare?: boolean;
  onSelect?: (item: StackedListItem) => void;
}
export function StackedList(props: StackedListProps): JSX.Element;
