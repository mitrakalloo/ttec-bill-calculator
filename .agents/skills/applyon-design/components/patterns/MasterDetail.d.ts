import { ComponentType } from 'react';

export interface MasterDetailListProps<T> {
  items: T[];
  selectedId?: string | number | null;
  onSelect: (item: T) => void;
}

export interface MasterDetailDetailProps<T> {
  item: T;
}

export interface MasterDetailProps<T = any> {
  /** Items to list and sort. */
  items?: T[];
  /** Returns a stable id for an item. Defaults to item.id. */
  getId?: (item: T) => string | number;
  /** Renders the left pane. Receives { items, selectedId, onSelect }. */
  ListComponent: ComponentType<MasterDetailListProps<T>>;
  /** Renders the right pane for the selected item. Receives { item }. */
  DetailComponent: ComponentType<MasterDetailDetailProps<T>>;
  /** Sort key (string) or comparator function applied to items before display. */
  sortBy?: keyof T | ((a: T, b: T) => number);
  sortDirection?: 'asc' | 'desc';
  listWidth?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  /** Controlled selection (optional). */
  selectedId?: string | number | null;
  onSelectedIdChange?: (id: string | number) => void;
  /** Container width (px) below which the layout switches to a single-pane mobile flow. Defaults to 640. */
  mobileBreakpoint?: number;
}

export function MasterDetail<T = any>(props: MasterDetailProps<T>): JSX.Element;
