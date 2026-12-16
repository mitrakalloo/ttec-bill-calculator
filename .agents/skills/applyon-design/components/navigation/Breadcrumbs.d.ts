export interface BreadcrumbItem { label: string; href?: string; onClick?: () => void; }
export interface BreadcrumbsProps { items?: BreadcrumbItem[]; }
export function Breadcrumbs(props: BreadcrumbsProps): JSX.Element;
