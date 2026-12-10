import { Navigate, type RouteObject } from 'react-router';
import { Routes } from '@/config/routes';
import { lazyImport } from '@/utils/lazyImport';

const { ManageIndexes } = lazyImport(() => import('./pages/ManageIndexes'), 'ManageIndexes');
const { IndexRecords } = lazyImport(() => import('./pages/IndexData'), 'IndexRecords');
const { IndexFields } = lazyImport(() => import('./pages/IndexData'), 'IndexFields');
const { IndexImports } = lazyImport(() => import('./pages/IndexData'), 'IndexImports');
const { ImportDetail } = lazyImport(() => import('./pages/ImportDetail'), 'ImportDetail');

export const indexesRoutes: RouteObject[] = [
  { path: Routes.workspace.indexes, element: <ManageIndexes /> },
  { path: Routes.workspace.index, element: <Navigate to="data" replace /> },
  { path: Routes.workspace.indexData, element: <IndexRecords /> },
  { path: Routes.workspace.indexFields, element: <IndexFields /> },
  { path: Routes.workspace.indexImports, element: <IndexImports /> },
  { path: Routes.workspace.importDetail, element: <ImportDetail /> },
];
