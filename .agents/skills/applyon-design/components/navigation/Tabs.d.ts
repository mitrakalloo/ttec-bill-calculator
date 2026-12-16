export interface TabItem { label: string; content?: React.ReactNode; icon?: string; badge?: string | number; }
export interface TabsProps { tabs?: TabItem[]; defaultIndex?: number; showIcons?: boolean; showBadges?: boolean; }
export function Tabs(props: TabsProps): JSX.Element;
