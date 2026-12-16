export interface DropdownMenuItem {
  label: string;
  icon?: string;
  avatar?: string;
  role?: string;
  selected?: boolean;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  divider?: boolean;
  onClick?: () => void;
}
export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items?: DropdownMenuItem[];
  header?: string;
  align?: 'left' | 'right';
  searchable?: boolean;
  searchPlaceholder?: string;
  nullOption?: { label: string; selected?: boolean; onClick?: () => void };
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export function DropdownMenu(props: DropdownMenuProps): JSX.Element;
