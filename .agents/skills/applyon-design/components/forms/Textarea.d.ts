export interface TextareaProps {
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  error?: string;
  disabled?: boolean;
  rows?: number;
  maxLength?: number;
  required?: boolean;
}
export function Textarea(props: TextareaProps): JSX.Element;
