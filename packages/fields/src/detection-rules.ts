export const DetectionRules = {
  matchingShareToSuggestType: 0.9,
  examplesPerField: 3,
  categoryMaxDistinctValues: 50,
  categoryMaxDistinctShare: 0.5,
  categoryMaxAverageLength: 50,
  categoryMinValues: 2,
  exampleMaxLength: 200,
  idMaxBytes: 512,
  invalidValuesKept: 1000,
  booleanWords: new Set(['true', 'false', 'yes', 'no']),
} as const;
