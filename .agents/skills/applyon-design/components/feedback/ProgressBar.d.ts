export interface ProgressBarProps {
  label?: string;
  value?: number;
  total?: number;
  status?: 'active' | 'success' | 'error';
  showPercent?: boolean;
}
export function ProgressBar(props: ProgressBarProps): JSX.Element;
