import type { DetectedField } from '@searchnest/fields';
import type { Import } from '@/modules/imports/types';
import type { SearchIndex } from '@/modules/indexes/types';

export const buildIndex = (overrides: Partial<SearchIndex> = {}): SearchIndex => ({
  id: 'idx_1',
  name: 'Cars',
  status: 'ready',
  recordCount: 2432,
  recordsUpdatedAt: '2026-11-29T09:00:00.000Z',
  createdAt: '2026-11-28T09:00:00.000Z',
  fields: [
    { name: 'id', type: 'text', isPrimaryKey: true },
    { name: 'price', type: 'number', isPrimaryKey: false },
  ],
  fieldsVersion: 2,
  deletedFieldNames: [],
  ...overrides,
});

export const buildImport = (overrides: Partial<Import> = {}): Import => ({
  id: 'imp_1',
  indexId: 'idx_1',
  kind: 'import',
  source: 'file',
  replace: false,
  status: 'succeeded',
  fileName: 'cars.csv',
  sizeBytes: 1200,
  progress: 1,
  createdBy: { id: 'mem_1', name: 'Bob Kessler' },
  receivedCount: 10,
  createdCount: 6,
  updatedCount: 2,
  rejectedCount: 2,
  conversions: [],
  rejections: [],
  failureReason: null,
  hasRejectedFile: true,
  previousRecordCount: null,
  fieldChanges: [],
  clearedValues: [],
  createdAt: '2026-11-29T09:00:00.000Z',
  startedAt: '2026-11-29T09:00:01.000Z',
  finishedAt: '2026-11-29T09:00:49.000Z',
  ...overrides,
});

const NO_INVALID = { text: 0, category: 0, number: 0, boolean: 0, date: 0, link: 0, image_link: 0 };
const NO_INVALID_VALUES = {
  text: [],
  category: [],
  number: [],
  boolean: [],
  date: [],
  link: [],
  image_link: [],
};

export const buildDetectedField = (overrides: Partial<DetectedField> = {}): DetectedField => ({
  name: 'id',
  type: 'text',
  examples: ['car-1', 'car-2'],
  filledCount: 10,
  emptyCount: 0,
  invalidCount: 0,
  invalidCounts: NO_INVALID,
  invalidValues: NO_INVALID_VALUES,
  unique: true,
  primaryKeyProblem: null,
  ...overrides,
});
