import { DatabaseIcon, GearSixIcon, type Icon } from '@phosphor-icons/react';
import type { Permission } from '@searchnest/authorization';
import { Routes } from './routes';

export type NavItem = {
  path: string;
  labelKey: 'nav.indexes' | 'nav.settings';
  Icon: Icon;
  permission?: Permission;
};

export const MAIN_NAV: readonly NavItem[] = [
  { path: Routes.workspace.indexes, labelKey: 'nav.indexes', Icon: DatabaseIcon },
  { path: Routes.workspace.settings, labelKey: 'nav.settings', Icon: GearSixIcon },
];
