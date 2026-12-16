import React from 'react';
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'warning' | 'outline-danger' | 'outline-success' | 'outline-warning';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  children?: React.ReactNode;
  onClick?: () => void;
}
export function Button(props: ButtonProps): JSX.Element;

export interface IconButtonProps {
  icon: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  label?: string;
}
export function IconButton(props: IconButtonProps): JSX.Element;

export interface DropdownButtonItem { label: string; onClick?: () => void; }
export interface DropdownButtonProps {
  label: string;
  items?: DropdownButtonItem[];
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onSelect?: (label: string) => void;
}
export function DropdownButton(props: DropdownButtonProps): JSX.Element;

