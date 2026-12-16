import * as React from 'react';
export interface ConversationEmptyStateProps {
  title?: string;
  subtitle?: string;
  suggestions?: string[];
  onSelectSuggestion?: (suggestion: string) => void;
  children?: React.ReactNode;
}
export function ConversationEmptyState(props: ConversationEmptyStateProps): JSX.Element;
