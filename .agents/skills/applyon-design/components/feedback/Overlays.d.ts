export interface ModalAction { label: string; onClick?: () => void; variant?: 'primary' | 'default'; }
export interface ModalProps {
  open: boolean;
  title?: string;
  children?: React.ReactNode;
  onClose?: () => void;
  showDismiss?: boolean;
  actions?: ModalAction[];
}
export function Modal(props: ModalProps): JSX.Element;
export interface ConfirmDialogProps {
  open?: boolean;
  title?: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}
export function ConfirmDialog(props: ConfirmDialogProps): JSX.Element;
