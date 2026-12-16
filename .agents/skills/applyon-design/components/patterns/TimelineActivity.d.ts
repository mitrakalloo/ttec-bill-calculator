export interface TimelineActivityProps {
  /** lucide-static icon name, e.g. "file-plus", "message-circle", "check". */
  icon?: string;
  description: string;
  /** Short label chip, e.g. "Comment", "Status change". */
  category?: string;
  /** Actor name. */
  user?: string;
  /** The user's role, shown alongside their name. */
  role?: string;
  /** Preformatted timestamp string. */
  timestamp: string;
  /** Hides the connecting line below (set on the last item in a Timeline). */
  isLast?: boolean;
}
export function TimelineActivity(props: TimelineActivityProps): JSX.Element;
export interface TimelineProps { children?: React.ReactNode; }
export function Timeline(props: TimelineProps): JSX.Element;
