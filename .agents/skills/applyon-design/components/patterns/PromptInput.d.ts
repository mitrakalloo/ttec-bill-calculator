export interface PromptAttachment { label: string; icon?: string; }
export interface PromptInputHandle { fillPrompt: (text: string) => void; focus: () => void; }
export interface PromptInputProps {
  placeholder?: string;
  defaultValue?: string;
  onSubmit?: (value: string) => void;
  disabled?: boolean;
  attachments?: (string | PromptAttachment)[];
  contactRecords?: { id: string; title: string; meta: string }[];
  applicationRecords?: { id: string; title: string; meta: string }[];
  cyclePlaceholders?: string[];
  enableAttachFile?: boolean;
  enableAttachContact?: boolean;
  enableAttachApplication?: boolean;
  enableShortcuts?: boolean;
  enableTemplates?: boolean;
  inlineLayout?: boolean;
}
export const PromptInput: React.ForwardRefExoticComponent<PromptInputProps & React.RefAttributes<PromptInputHandle>>;
