export const DetectionRules = {
  matchingShareToSuggestType: 0.9,
  examplesPerField: 3,
  categoryMaxDistinctValues: 50,
  categoryMaxDistinctShare: 0.5,
  categoryMaxAverageLength: 50,
  booleanWords: new Set(['true', 'false', 'yes', 'no']),
} as const;
