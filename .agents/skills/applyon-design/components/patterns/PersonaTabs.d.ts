export interface Persona { label: string; headline: string; body: string; }
export interface PersonaTabsProps {
  personas?: Persona[];
}
export function PersonaTabs(props: PersonaTabsProps): JSX.Element;
