import { PreBuiltTool } from './ToolSelector';
export interface PromptSessionRun { tool?: PreBuiltTool; files?: { label: string }[]; text?: string; }
export const PromptSession: (props: { tool?: PreBuiltTool; onRun?: (run: PromptSessionRun) => void; onBack: () => void; ctaLabel?: string }) => JSX.Element;
