import { NoteInputUser } from './NoteInput';

export interface NotesCardNote {
  id: string;
  body: string;
  author: string;
  role?: string;
  timestamp: string;
  /** Sortable date (ISO string or epoch ms). Enables most-recent-first sort. */
  date?: string | number;
  edited?: boolean;
}
export interface NotesCardProps {
  title?: string;
  notes?: NotesCardNote[];
  /** Notes shown before "View All" is needed. 0 shows all. Default 3. */
  maxNotes?: number;
  users?: NoteInputUser[];
  maxLength?: number;
  /** Shows the header "View All" link when provided. */
  onViewAll?: () => void;
  onAddNote?: (text: string) => void;
  onEditNote?: (id: string, text: string) => void;
  onDeleteNote?: (id: string) => void;
}
export function NotesCard(props: NotesCardProps): JSX.Element;
