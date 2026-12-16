export interface DateRange { start: Date | null; end: Date | null; }
export interface DatePickerProps {
  label?: string;
  value?: Date | DateRange;
  defaultValue?: Date | DateRange;
  onChange?: (value: Date | DateRange) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  range?: boolean;
  /** Display format using tokens: YYYY, YY, MMMM, MMM, MM, M, DD, D. Default "MMM D, YYYY". */
  dateFormat?: string;
  /** Earliest selectable date (inclusive). Dates before it are dimmed and unclickable. */
  minDate?: Date | null;
  /** Latest selectable date (inclusive). Dates after it are dimmed and unclickable. */
  maxDate?: Date | null;
  /** Range mode only. true shows the default preset list (7 days, month to date, 1 month, 3 months);
   *  pass an array of { label, getValue: () => DateRange } to supply custom presets; false/omitted hides the list. */
  rangePresets?: boolean | RangePreset[];
}
export interface RangePreset { label: string; getValue: () => DateRange; }
export function DatePicker(props: DatePickerProps): JSX.Element;
