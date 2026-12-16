import React from 'react';
export interface BannerAction {
  label: string;
  onClick?: () => void;
  variant?: 'primary' | 'outline';
}
export interface BannerProps {
  tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  heading: string;
  description?: string;
  icon?: string | boolean;
  actions?: BannerAction[];
  dismissable?: boolean;
  onDismiss?: () => void;
}
export function Banner(props: BannerProps): JSX.Element;
