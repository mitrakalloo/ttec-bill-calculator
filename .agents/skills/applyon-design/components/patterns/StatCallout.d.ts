export interface StatCalloutProps {
  label: string;
  value: string;
  trend?: 'up' | 'down' | 'flat';
  trendValue?: string;
  trendColor?: string;
  footer?: string;
  showTrendIcon?: boolean;
  light?: boolean;
  bare?: boolean;
}
export function StatCallout(props: StatCalloutProps): JSX.Element;
export interface StatStripProps {
  stats?: StatCalloutProps[];
  light?: boolean;
  header?: string;
  subheader?: string;
  variant?: 'default' | 'bordered';
}
export function StatStrip(props: StatStripProps): JSX.Element;
