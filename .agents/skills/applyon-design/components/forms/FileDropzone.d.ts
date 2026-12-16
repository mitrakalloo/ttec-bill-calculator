export interface FileDropzoneProps {
  label?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  onChange?: (files: File[]) => void;
  disabled?: boolean;
}
export function FileDropzone(props: FileDropzoneProps): JSX.Element;
