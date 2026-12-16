export interface ContactSearchRecord {
  id: string;
  name: string;
  meta?: string;
  email?: string;
  number?: string;
  badge?: string;
  badgeTone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
}
export interface ContactSearchProps {
  contacts?: ContactSearchRecord[];
  placeholder?: string;
  showBadges?: boolean;
  badgeTone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
  badgesFirst?: boolean;
  selectedId?: string | null;
  onSelect?: (contact: ContactSearchRecord) => void;
  onClear?: () => void;
  emptyLabel?: string;
  /** Shown when there are zero matches (label/onClick), and also appended as a persistent "Create new contact" row below any matches whenever the query is non-empty — for when none of the matches are the right person (e.g. searching "John" finds John Doe but the user needs John Smith). newLabel overrides the row's text, e.g. q => `Add "${q}" as a new contact`. */
  emptyAction?: { label: string; onClick?: (query: string) => void; newLabel?: (query: string) => string };
  maxHeight?: number;
  autoFocus?: boolean;
  /** Which field(s) show as the result row's description. Default "numberEmail" (member number – email, falling back to meta). */
  descriptionField?: 'numberEmail' | 'meta' | 'email' | 'number';
  /** "dropdown" (default) floats results in an overlay beneath the field. "inline" renders results as a static list underneath, always visible, taking up layout space — for a dedicated lookup panel rather than a search-as-overlay pattern. */
  displayMode?: 'dropdown' | 'inline';
}
export function ContactSearch(props: ContactSearchProps): JSX.Element;
