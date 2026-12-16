export interface ContactRecord { id: string; name: string; meta?: string; email?: string; number?: string; isNew?: boolean; }
export interface AddToContactProps {
  label?: string;
  contacts?: ContactRecord[];
  attachment?: string;
  attached?: ContactRecord | null;
  onAttach?: (contact: ContactRecord) => void;
  onCreate?: (contact: ContactRecord) => void;
  onRemove?: (contact: ContactRecord) => void;
  variant?: 'outline' | 'primary';
}
export function AddToContact(props: AddToContactProps): JSX.Element;
