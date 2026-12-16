export interface ConversationProps {
  children?: React.ReactNode;
  autoScroll?: boolean;
}
export function Conversation(props: ConversationProps): JSX.Element;
export function useConversation(): { isAtBottom: boolean; scrollToBottom: (smooth?: boolean) => void };
