import { ContactSearchRecord } from '../patterns/ContactSearch';
export interface NavSearchProps {
  placeholder?: string;
  onOpen?: () => void;
  onSelect?: (contact: ContactSearchRecord) => void;
}
export function NavSearch(props: NavSearchProps): JSX.Element;
