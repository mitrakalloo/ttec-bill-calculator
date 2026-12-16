import * as React from 'react';
export interface MessageProps {
  role?: 'user' | 'assistant';
  avatar?: React.ReactNode;
  children?: React.ReactNode;
}
export function Message(props: MessageProps): JSX.Element;
