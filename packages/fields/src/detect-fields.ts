import { convertValue, isEmptyValue, looksLikeImageLink } from './convert-value.js';
import { DetectionRules } from './detection-rules.js';
import { fieldNameProblem } from './field-name.js';
import type { FieldType } from './field-types.js';

export type DetectedField = {
  name: string;
  type: FieldType;
  examples: string[];
  filledCount: number;
  emptyCount: number;
  invalidCount: number;
  unique: boolean;
};

export function exampleText(raw: unknown): string {
  return typeof raw === 'string' ? raw : JSON.stringify(raw);
}

const shareMatching = (values: readonly unknown[], matches: (value: unknown) => boolean) =>
  values.filter(matches).length / values.length;

const mostlyMatch = (values: readonly unknown[], matches: (value: unknown) => boolean) =>
  shareMatching(values, matches) >= DetectionRules.matchingShareToSuggestType;

const convertsTo = (type: FieldType) => (value: unknown) => convertValue(type, value).ok;

const isBooleanWord = (value: unknown): boolean =>
  typeof value === 'boolean' ||
  (typeof value === 'string' && DetectionRules.booleanWords.has(value.trim().toLowerCase()));

function looksLikeCategory(values: readonly unknown[]): boolean {
  if (values.some(Array.isArray)) return true;
  const texts = values.map(exampleText);
  const distinct = new Set(texts).size;
  const averageLength = texts.reduce((total, text) => total + text.length, 0) / texts.length;
  return (
    distinct <= DetectionRules.categoryMaxDistinctValues &&
    distinct <= Math.max(1, values.length * DetectionRules.categoryMaxDistinctShare) &&
    averageLength <= DetectionRules.categoryMaxAverageLength
  );
}

export function suggestFieldType(values: readonly unknown[]): FieldType {
  const filled = values.filter((value) => !isEmptyValue(value));
  if (filled.length === 0) return 'text';
  if (mostlyMatch(filled, isBooleanWord)) return 'boolean';
  if (mostlyMatch(filled, convertsTo('number'))) return 'number';
  if (mostlyMatch(filled, convertsTo('date'))) return 'date';
  if (mostlyMatch(filled, convertsTo('link'))) {
    return mostlyMatch(filled, looksLikeImageLink) ? 'image_link' : 'link';
  }
  return looksLikeCategory(filled) ? 'category' : 'text';
}

function fieldNamesInOrder(records: readonly Record<string, unknown>[]): string[] {
  const names = new Set<string>();
  for (const record of records) {
    for (const name of Object.keys(record)) {
      if (!fieldNameProblem(name)) names.add(name);
    }
  }
  return [...names];
}

export function detectFields(records: readonly Record<string, unknown>[]): DetectedField[] {
  return fieldNamesInOrder(records).map((name) => {
    const values = records.map((record) => record[name]);
    const filled = values.filter((value) => !isEmptyValue(value));
    const texts = filled.map(exampleText);
    const type = suggestFieldType(filled);
    return {
      name,
      type,
      examples: [...new Set(texts)].slice(0, DetectionRules.examplesPerField),
      filledCount: filled.length,
      emptyCount: values.length - filled.length,
      invalidCount: filled.filter((value) => !convertsTo(type)(value)).length,
      unique: filled.length === values.length && new Set(texts).size === filled.length,
    };
  });
}
