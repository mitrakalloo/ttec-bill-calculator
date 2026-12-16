export interface DrawerAction { label: string; onClick?: () => void; variant?: 'primary' | 'danger' | 'default'; }
export interface DrawerProps {
  open: boolean;
  title?: string;
  children?: React.ReactNode;
  onClose?: () => void;
  showDismiss?: boolean;
  position?: 'left' | 'right';
  size?: 'narrow' | 'medium' | 'wide';
  actions?: DrawerAction[];
  /** Custom content pinned to the drawer footer, above `actions` if both are given (e.g. a composer input). */
  footer?: React.ReactNode;
}
export function Drawer(props: DrawerProps): JSX.Element | null;
