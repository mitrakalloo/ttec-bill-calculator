export interface MultiSelectOption {
  value: string;
  label: string;
}
export interface MultiSelectProps {
  label?: string;
  options?: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Fires when the user adds an item that isn't in `options` (requires `creatable`). */
  onCreate?: (item: MultiSelectOption) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  searchable?: boolean;
  /** Offer an "Add “query”" row when the typed text has no exact match. */
  creatable?: boolean;
  /** 'inline' types directly in the chip field; 'popover' puts search at the top of the panel. */
  searchPlacement?: 'inline' | 'popover';
  closeOnSelect?: boolean;
}
export function MultiSelect(props: MultiSelectProps): JSX.Element;
