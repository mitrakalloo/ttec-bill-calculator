export interface RichTextEditorProps {
  label?: string;
  placeholder?: string;
  defaultValue?: string;
  minHeight?: number;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onChange?: (html: string) => void;
  /** Toggle individual formatting tools on/off — disabled tools are hidden from the toolbar entirely. */
  enableBold?: boolean;
  enableItalic?: boolean;
  enableUnderline?: boolean;
  enableLists?: boolean;
  enableUndoRedo?: boolean;
}
export function RichTextEditor(props: RichTextEditorProps): JSX.Element;
