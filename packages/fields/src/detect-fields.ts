import { convertValue, isEmptyValue, looksLikeImageLink } from './convert-value.js';
import { DetectionRules } from './detection-rules.js';
import { fieldNameProblem } from './field-name.js';
import { FIELD_TYPES, type FieldType, MAX_FIELDS } from './field-types.js';

export type InvalidValue = { row: number; value: string };

export type PrimaryKeyProblem =
  | { kind: 'empty'; count: number }
  | { kind: 'duplicate'; value: string; rows: [number, number] }
  | { kind: 'too_long'; row: number };

export type DetectedField = {
  name: string;
  type: FieldType;
  examples: string[];
  filledCount: number;
  emptyCount: number;
  invalidCount: number;
  invalidCounts: Record<FieldType, number>;
  invalidValues: Record<FieldType, InvalidValue[]>;
  unique: boolean;
  primaryKeyProblem: PrimaryKeyProblem | null;
};

export function exampleText(raw: unknown): string {
  return typeof raw === 'string' ? raw : JSON.stringify(raw);
}

const isEmptyList = (raw: unknown): boolean => Array.isArray(raw) && raw.every(isEmptyValue);

const shorten = (text: string): string =>
  text.length > DetectionRules.exampleMaxLength
    ? `${text.slice(0, DetectionRules.exampleMaxLength)}…`
    : text;

const encoder = new TextEncoder();

const isBooleanWord = (value: unknown): boolean =>
  typeof value === 'boolean' ||
  (typeof value === 'string' && DetectionRules.booleanWords.has(value.trim().toLowerCase()));

class FieldStats {
  filled = 0;
  booleanWords = 0;
  imageLinks = 0;
  lists = 0;
  textLength = 0;
  readonly converts = Object.fromEntries(FIELD_TYPES.map((type) => [type, 0])) as Record<
    FieldType,
    number
  >;
  readonly invalid = Object.fromEntries(
    FIELD_TYPES.map((type) => [type, [] as InvalidValue[]]),
  ) as Record<FieldType, InvalidValue[]>;
  readonly examples = new Set<string>();
  readonly distinct = new Set<string>();
  seen: Map<string, number> | undefined = new Map();
  keyProblem: PrimaryKeyProblem | null = null;

  constructor(readonly name: string) {}

  markMissing(count: number): void {
    this.seen = undefined;
    this.keyProblem = { kind: 'empty', count };
  }

  add(raw: unknown, row: number): void {
    if (isEmptyValue(raw) || isEmptyList(raw)) {
      this.seen = undefined;
      if (this.keyProblem?.kind === 'empty') this.keyProblem.count++;
      else this.keyProblem = { kind: 'empty', count: 1 };
      return;
    }
    const text = exampleText(raw);
    this.filled++;
    this.textLength += text.length;
    if (Array.isArray(raw)) this.lists++;
    if (isBooleanWord(raw)) this.booleanWords++;
    for (const type of FIELD_TYPES) {
      if (convertValue(type, raw).ok) this.converts[type]++;
      else if (this.invalid[type].length < DetectionRules.invalidValuesKept) {
        this.invalid[type].push({ row, value: shorten(text) });
      }
    }
    if (looksLikeImageLink(raw)) this.imageLinks++;
    if (this.examples.size < DetectionRules.examplesPerField) this.examples.add(shorten(text));
    if (this.distinct.size <= DetectionRules.categoryMaxDistinctValues) this.distinct.add(text);
    if (!this.seen) return;
    const firstRow = this.seen.get(text);
    if (firstRow !== undefined) {
      this.keyProblem = { kind: 'duplicate', value: shorten(text), rows: [firstRow, row] };
      this.seen = undefined;
    } else if (encoder.encode(text).length > DetectionRules.idMaxBytes) {
      this.keyProblem = { kind: 'too_long', row };
      this.seen = undefined;
    } else {
      this.seen.set(text, row);
    }
  }

  private mostly(count: number): boolean {
    return count / this.filled >= DetectionRules.matchingShareToSuggestType;
  }

  private looksLikeCategory(): boolean {
    if (!this.mostly(this.converts.category)) return false;
    if (this.lists > 0) return true;
    return (
      this.filled >= DetectionRules.categoryMinValues &&
      this.distinct.size <= DetectionRules.categoryMaxDistinctValues &&
      this.distinct.size <= Math.max(1, this.filled * DetectionRules.categoryMaxDistinctShare) &&
      this.textLength / this.filled <= DetectionRules.categoryMaxAverageLength
    );
  }

  suggestedType(): FieldType {
    if (this.filled === 0) return 'text';
    if (this.booleanWords > 0 && this.mostly(this.converts.boolean)) return 'boolean';
    if (this.mostly(this.converts.number)) return 'number';
    if (this.mostly(this.converts.date)) return 'date';
    if (this.mostly(this.converts.link)) {
      return this.mostly(this.imageLinks) ? 'image_link' : 'link';
    }
    return this.looksLikeCategory() ? 'category' : 'text';
  }

  result(rowCount: number): DetectedField {
    const type = this.suggestedType();
    const invalidCounts = Object.fromEntries(
      FIELD_TYPES.map((candidate) => [candidate, this.filled - this.converts[candidate]]),
    ) as Record<FieldType, number>;
    return {
      name: this.name,
      type,
      examples: [...this.examples],
      filledCount: this.filled,
      emptyCount: rowCount - this.filled,
      invalidCount: invalidCounts[type],
      invalidCounts,
      invalidValues: this.invalid,
      unique: this.seen !== undefined && this.filled === rowCount,
      primaryKeyProblem: this.keyProblem,
    };
  }
}

export class FieldDetector {
  private readonly fields = new Map<string, FieldStats>();
  private readonly lowerNames = new Set<string>();
  private readonly ignored = new Set<string>();
  private rows = 0;

  get rowCount(): number {
    return this.rows;
  }

  get ignoredNames(): string[] {
    return [...this.ignored];
  }

  add(record: Readonly<Record<string, unknown>>): void {
    for (const name of Object.keys(record)) {
      if (this.fields.has(name) || this.ignored.has(name)) continue;
      const lower = name.toLowerCase();
      if (fieldNameProblem(name) || this.fields.size >= MAX_FIELDS || this.lowerNames.has(lower)) {
        this.ignored.add(name);
        continue;
      }
      this.lowerNames.add(lower);
      const stats = new FieldStats(name);
      if (this.rows > 0) stats.markMissing(this.rows);
      this.fields.set(name, stats);
    }
    for (const stats of this.fields.values()) stats.add(record[stats.name], this.rows + 1);
    this.rows++;
  }

  result(): DetectedField[] {
    return [...this.fields.values()].map((stats) => stats.result(this.rows));
  }
}

export function suggestFieldType(values: readonly unknown[]): FieldType {
  const stats = new FieldStats('value');
  values.forEach((value, index) => stats.add(value, index + 1));
  return stats.suggestedType();
}

export function detectFields(records: readonly Record<string, unknown>[]): DetectedField[] {
  const detector = new FieldDetector();
  for (const record of records) detector.add(record);
  return detector.result();
}
