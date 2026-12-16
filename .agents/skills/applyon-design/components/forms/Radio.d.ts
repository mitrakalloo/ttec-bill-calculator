export interface RadioProps { label?: string; name?: string; checked?: boolean; defaultChecked?: boolean; onChange?: (e: any) => void; error?: string; disabled?: boolean; }
export function Radio(props: RadioProps): JSX.Element;
