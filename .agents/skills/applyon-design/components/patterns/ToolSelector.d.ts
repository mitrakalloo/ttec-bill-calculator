export interface PreBuiltTool { icon: string; label: string; subheading?: string; assistantPrompt?: string; instructions?: string; inputType?: 'file' | 'text' | 'file+text'; group?: string; }
export const ToolSelector: (props: { items: PreBuiltTool[]; onSelect: (tool: PreBuiltTool) => void }) => JSX.Element;
