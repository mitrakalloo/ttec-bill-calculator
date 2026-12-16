export interface FindingItem { label: string; detail?: string; tone?: 'positive' | 'warning' | 'negative' | 'neutral'; }
export interface FindingsSummarySource { name: string; onClick?: () => void; }
export interface FindingsSummaryStatus { label: string; tone?: 'verified' | 'needs-review' | 'flagged'; }
export interface FindingsSummaryProps { title?: string; summary?: string; items?: FindingItem[]; source?: FindingsSummarySource; status?: FindingsSummaryStatus; collapsible?: boolean; defaultExpanded?: boolean; }
export function FindingsSummary(props: FindingsSummaryProps): JSX.Element;
