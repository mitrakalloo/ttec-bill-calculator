export interface SuggestionsProps {
  items?: string[];
  onSelect?: (label: string) => void;
}
export function Suggestions(props: SuggestionsProps): JSX.Element;
