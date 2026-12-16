export interface ButtonGroupProps {
  options?: string[];
  value?: string;
  onChange?: (value: string) => void;
}
export function ButtonGroup(props: ButtonGroupProps): JSX.Element;
