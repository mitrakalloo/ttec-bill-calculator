export interface FilterOptionsFilter {
  label: string;
  options: string[];
  value?: string | null;
  onChange?: (value: string | null) => void;
}
export interface FilterOptionsProps {
  filters?: FilterOptionsFilter[];
  visibleCount?: number;
  onClearAll?: () => void;
}
export function FilterOptions(props: FilterOptionsProps): JSX.Element;
