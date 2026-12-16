export interface MessageAvatarProps {
  role?: 'user' | 'assistant';
  name?: string;
  icon?: string;
}
export function MessageAvatar(props: MessageAvatarProps): JSX.Element;
