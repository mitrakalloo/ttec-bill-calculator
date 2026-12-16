export interface MenuItem {
  id?: string;
  label?: string;
  icon?: string;
  badge?: string | number;
  divider?: boolean;
  onClick?: () => void;
  children?: MenuItem[];
  defaultOpen?: boolean;
}
export interface MenuProps {
  items?: MenuItem[];
  orientation?: 'vertical' | 'horizontal';
  activeId?: string;
}
export function Menu(props: MenuProps): JSX.Element;
