export interface TooltipProps { label: string; children?: React.ReactNode; position?: 'top' | 'bottom' | 'left' | 'right'; theme?: 'dark' | 'light'; maxWidth?: number; interactive?: boolean; }
export function Tooltip(props: TooltipProps): JSX.Element;
