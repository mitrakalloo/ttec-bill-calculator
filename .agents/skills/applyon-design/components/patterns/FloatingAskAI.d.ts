import React from 'react';
export interface AskAIMessage { role: 'user' | 'assistant'; text: string; }
export interface FloatingAskAIProps {
  position?: 'bottom-right' | 'bottom-left';
  title?: string;
  placeholder?: string;
  suggestions?: string[];
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  initialMessages?: AskAIMessage[];
  onSend?: (text: string, respond: (text: string) => void) => void;
}
export function FloatingAskAI(props: FloatingAskAIProps): JSX.Element;
