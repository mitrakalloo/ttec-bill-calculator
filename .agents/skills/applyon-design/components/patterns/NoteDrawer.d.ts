export interface NoteRecord {
  id: string;
  body: string;
  author: string;
  role?: string;
  /** Preformatted timestamp string, e.g. "Aug 13, 2026 · 2:04 PM". */
  timestamp: string;
  /** Sortable date (ISO string or epoch ms). When any note has this, the list is sorted most-recent-first; otherwise notes are shown in the given order. */
  date?: string | number;
  edited?: boolean;
}
export interface NoteDrawerUser {
  id: string;
  name: string;
  role?: string;
  handle?: string;
}
export interface NoteDrawerProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  position?: 'left' | 'right';
  size?: 'narrow' | 'medium' | 'wide';
  notes?: NoteRecord[];
  /** Notes shown per page. */
  pageSize?: number; // default 10
  /** roster available for @mention autocomplete in the composer */
  users?: NoteDrawerUser[];
  maxLength?: number;
  onAddNote?: (text: string) => void;
  /** shows a kebab "Edit" action per note and swaps it into inline edit mode; call updates the note text. */
  onEditNote?: (id: string, text: string) => void;
  /** shows a kebab "Delete" action per note. */
  onDeleteNote?: (id: string) => void;
}
export function NoteDrawer(props: NoteDrawerProps): JSX.Element | null;
