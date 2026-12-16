import React from 'react';
export interface ContainerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  children?: React.ReactNode;
}
export function Container(props: ContainerProps): JSX.Element;
