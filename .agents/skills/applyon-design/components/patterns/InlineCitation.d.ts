export interface CitationItem { title: string; publishedDate?: string; pageNumber?: number | string; topics?: string[]; href?: string; onOpen?: (citation: CitationItem) => void; }
export interface InlineCitationProps {
  citations: CitationItem[];
  variant?: 'label' | 'number';
  index?: number;
}
export function InlineCitation(props: InlineCitationProps): JSX.Element | null;
