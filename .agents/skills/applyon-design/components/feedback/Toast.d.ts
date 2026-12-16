export interface ToastOptions {
  message: string;
  tone?: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
  semantic?: boolean;
  dismissable?: boolean;
}
export function ToastProvider(props: { children?: React.ReactNode; position?: 'top' | 'bottom' | 'left' | 'right' }): JSX.Element;
export function useToast(): { show: (opts: ToastOptions) => string; dismiss: (id: string) => void };
export interface ToastProps extends ToastOptions { onDismiss?: () => void; closing?: boolean; onExited?: () => void; }
export function Toast(props: ToastProps): JSX.Element;
