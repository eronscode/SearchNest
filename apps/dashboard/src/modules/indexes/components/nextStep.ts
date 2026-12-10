import type { SearchIndex } from '../types';

export type NextStep = 'import-data' | 'search-page';

export const nextStepOf = (index: Pick<SearchIndex, 'status' | 'recordCount'>): NextStep =>
  index.status === 'ready' && index.recordCount > 0 ? 'search-page' : 'import-data';
