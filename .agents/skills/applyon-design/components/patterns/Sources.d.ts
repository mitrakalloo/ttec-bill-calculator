export interface SourceItem { title?: string; url: string; }
export interface SourcesProps {
  items?: SourceItem[];
}
export function Sources(props: SourcesProps): JSX.Element | null;
