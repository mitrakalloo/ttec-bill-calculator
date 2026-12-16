import React from 'react';
export interface FloatingActionBarAction {
  label: string;
  icon?: string;
  onClick?: () => void;
  variant?: 'default' | 'danger';
}
export interface FloatingActionBarProps {
  count?: number;
  itemLabel?: string;
  actions?: FloatingActionBarAction[];
  onClear?: () => void;
}
export function FloatingActionBar(props: FloatingActionBarProps): JSX.Element;
