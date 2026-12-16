export interface NoteInputUser {
  id: string;
  name: string;
  role?: string;
  /** matched after @ when inserted; defaults to name with spaces stripped */
  handle?: string;
}
export interface NoteInputProps {
  placeholder?: string;
  defaultValue?: string;
  /** shows a small initials avatar to the left of the field */
  authorName?: string;
  /** roster available for @mention autocomplete */
  users?: NoteInputUser[];
  /** hard cap enforced on the field; character counter shown when set. 0/null disables the counter. */
  maxLength?: number;
  disabled?: boolean;
  submitLabel?: string;
  /** visible textarea rows before it grows with content */
  rows?: number; // default 1
  /** swaps the circular add CTA for Cancel/Save buttons, for editing an existing note's text (pass its body as defaultValue). */
  editing?: boolean;
  onSubmit?: (value: string) => void;
  onChange?: (value: string) => void;
  /** called with the trimmed draft when Save is clicked in editing mode. */
  onSave?: (value: string) => void;
  /** called when Cancel is clicked in editing mode; the field resets to defaultValue. */
  onCancel?: () => void;
}
export function NoteInput(props: NoteInputProps): JSX.Element;
