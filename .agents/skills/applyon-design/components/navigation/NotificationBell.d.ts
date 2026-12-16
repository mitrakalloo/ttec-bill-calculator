export interface Notification {
  id: string;
  title: string;
  description?: string;
  time?: string;
  icon?: string;
  read?: boolean;
}
export interface NotificationBellProps {
  notifications?: Notification[];
  onMarkAllRead?: () => void;
  onSelect?: (n: Notification) => void;
}
export function NotificationBell(props: NotificationBellProps): JSX.Element;
