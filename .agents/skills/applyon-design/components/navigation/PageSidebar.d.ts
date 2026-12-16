export interface PageSidebarSubItem {
  id: string;
  label: string;
}
export interface PageSidebarItem {
  id: string;
  icon: string;
  label: string;
  badge?: string | number;
  children?: PageSidebarSubItem[];
}
export interface PageSidebarProps {
  primaryItems?: PageSidebarItem[];
  secondaryLabel?: string;
  secondaryItems?: PageSidebarItem[];
  activeItem?: string;
  quotaUsed?: number;
  quotaTotal?: number;
  quotaResetDays?: number;
  forceCollapsed?: boolean;
  onNavigate?: (id: string) => void;
}
export function PageSidebar(props: PageSidebarProps): JSX.Element;
