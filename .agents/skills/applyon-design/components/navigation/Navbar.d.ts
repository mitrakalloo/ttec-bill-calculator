export interface NotificationItem { id: string; icon?: string; title: string; description?: string; time?: string; read?: boolean; }
export interface UserMenuItem { icon?: string; label: string; onClick?: () => void; danger?: boolean; divider?: boolean; }
export interface NavbarProps {
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  tenantName?: string;
  logoSrc?: string;
  notifications?: NotificationItem[];
  onMarkAllRead?: () => void;
  onSelectNotification?: (n: NotificationItem) => void;
  userName?: string;
  userEmail?: string;
  userMenuItems?: UserMenuItem[];
}
export declare function Navbar(props: NavbarProps): JSX.Element;
