export interface FilePreviewAction { label: string; icon?: string; onClick?: () => void; variant?: 'primary' | 'secondary'; }
export interface FilePreviewModalProps {
  open?: boolean;
  title?: string;
  meta?: string;
  src?: string;
  kind?: 'pdf' | 'image' | 'sheet' | 'doc' | 'unknown';
  children?: React.ReactNode;
  actions?: FilePreviewAction[];
  onClose?: () => void;
  width?: number;
  height?: number;
  onAccept?: () => void;
  onReject?: () => void;
  acceptLabel?: string;
  rejectLabel?: string;
}
export function FilePreviewModal(props: FilePreviewModalProps): JSX.Element | null;
