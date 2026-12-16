export interface SelectOption {
  value: string;
  label: string;
}
export interface SelectOptionGroup {
  label: string;
  options: SelectOption[];
}
export interface SelectProps {
  label?: string;
  options?: SelectOption[] | SelectOptionGroup[];
  value?: string | string[];
  defaultValue?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  searchable?: boolean;
  multiple?: boolean;
}
export function Select(props: SelectProps): JSX.Element;
