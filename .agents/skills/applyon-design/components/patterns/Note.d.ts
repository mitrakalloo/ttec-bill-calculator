export interface NoteProps {
  /** Note body text. Truncated to `maxChars` characters with an ellipsis when set (0 disables truncation). */
  body: string;
  author: string;
  /** e.g. job title or team — shown beside the author name. */
  role?: string;
  /** Preformatted timestamp string, e.g. "Aug 13, 2026 · 2:04 PM". */
  timestamp: string;
  maxChars?: number;
  /** Shows a kebab menu with Edit/Delete when either is set. */
  onEdit?: () => void;
  onDelete?: () => void;
  /** Shows "(Edited)" after the timestamp. */
  edited?: boolean;
  /** Swaps the body for an inline editable textarea with Save/Cancel actions. */
  editing?: boolean;
  onSave?: (value: string) => void;
  onCancelEdit?: () => void;
}
export function Note(props: NoteProps): JSX.Element;
