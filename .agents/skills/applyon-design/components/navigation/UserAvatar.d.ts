export interface UserAvatarMenuItem {
  icon?: string;
  label?: string;
  divider?: boolean;
  danger?: boolean;
  onClick?: () => void;
}
export interface UserAvatarProps {
  name?: string;
  email?: string;
  size?: number;
  variant?: 'default' | 'small';
  items?: UserAvatarMenuItem[];
}
export function UserAvatar(props: UserAvatarProps): JSX.Element;
