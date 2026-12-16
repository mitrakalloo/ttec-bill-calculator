export interface InputProps {
  label?: string;
  placeholder?: string;
  type?: string;
  error?: string;
  help?: string;
  disabled?: boolean;
  defaultValue?: string;
  required?: boolean;
}
export function Input(props: InputProps): JSX.Element;
