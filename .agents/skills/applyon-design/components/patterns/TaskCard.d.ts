import { PreBuiltTool } from './ToolSelector';
export interface TaskCardProps { tool: PreBuiltTool; onClick?: () => void; disabled?: boolean; selected?: boolean; orientation?: 'horizontal' | 'portrait'; showDescription?: boolean; }
export const TaskCard: (props: TaskCardProps) => JSX.Element;
export interface TaskGridProps { items: PreBuiltTool[]; onSelect: (tool: PreBuiltTool) => void; }
export const TaskGrid: (props: TaskGridProps) => JSX.Element;
