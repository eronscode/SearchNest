import type { RouteObject } from 'react-router';
import { Routes } from '@/config/routes';
import { lazyImport } from '@/utils/lazyImport';

const { ManageIndexes } = lazyImport(() => import('./pages/ManageIndexes'), 'ManageIndexes');

export const indexesRoutes: RouteObject[] = [
  { path: Routes.workspace.indexes, element: <ManageIndexes /> },
];
