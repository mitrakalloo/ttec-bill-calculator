export interface DataFlowStep { icon?: React.ReactNode; label: string; }
export interface DataFlowDiagramProps {
  steps?: DataFlowStep[];
}
export function DataFlowDiagram(props: DataFlowDiagramProps): JSX.Element;
