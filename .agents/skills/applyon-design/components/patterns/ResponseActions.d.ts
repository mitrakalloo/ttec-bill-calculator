export interface ResponseAction { label: string; onClick?: () => void; variant?: 'primary' | 'outline'; }
export interface ResponseActionsProps {
  actions?: ResponseAction[];
  onFeedback?: (direction: 'up' | 'down') => void;
  onRedo?: () => void;
  onCopy?: () => void;
  text?: string;
}
export function ResponseActions(props: ResponseActionsProps): JSX.Element;
