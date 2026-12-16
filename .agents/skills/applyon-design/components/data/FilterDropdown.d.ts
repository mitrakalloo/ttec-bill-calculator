export interface FilterDropdownProps {
  label: string;
  options: string[];
  value?: string | string[] | null;
  onChange?: (value: string | string[] | null) => void;
  showAll?: boolean;
  multiSelect?: boolean;
  colorizeSelected?: boolean;
}
export function FilterDropdown(props: FilterDropdownProps): JSX.Element;
