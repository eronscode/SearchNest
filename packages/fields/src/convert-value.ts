import { z } from 'zod';
import type { FieldType } from './field-types.js';

export type FieldValue = string | number | boolean | string[];

export type Conversion =
  { ok: true; value: FieldValue | null; converted: boolean } | { ok: false; reason: string };

const NUMERIC_TEXT = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
const IMAGE_PATH = /\.(?:avif|gif|jpe?g|png|svg|webp)$/i;

const scalar = z.union([z.string(), z.number(), z.boolean()]);

const text = scalar.transform(String);

const category = z.union([
  text,
  z
    .array(z.union([scalar, z.null()]))
    .transform((items) => items.filter((item) => !isEmptyValue(item)).map(String))
    .transform((items) => (items.length > 0 ? items : null)),
]);

const number = z.union([
  z.number().finite(),
  z.string().trim().regex(NUMERIC_TEXT).transform(Number).pipe(z.number().finite()),
]);

const boolean = z.union([
  z.boolean(),
  z.literal([0, 1]).transform((value) => value === 1),
  z
    .string()
    .trim()
    .pipe(
      z.stringbool({
        truthy: ['true', 'yes', '1'],
        falsy: ['false', 'no', '0'],
        case: 'insensitive',
      }),
    ),
]);

const date = z
  .string()
  .trim()
  .pipe(z.union([z.iso.date(), z.iso.datetime({ offset: true, local: true })]));

const webAddress = z
  .string()
  .trim()
  .pipe(z.url({ protocol: /^https?$/ }));

const SCHEMAS: Record<FieldType, z.ZodType<FieldValue | null>> = {
  text,
  category,
  number,
  boolean,
  date,
  link: webAddress,
  image_link: webAddress,
};

const REASONS: Record<FieldType, string> = {
  text: 'Is a list or an object, not text',
  category: 'Is an object, or a list that contains lists or objects',
  number: 'Is not a number',
  boolean: 'Is not yes or no',
  date: 'Is not a date (use YYYY-MM-DD or an ISO 8601 date and time)',
  link: 'Is not a web address starting with http:// or https://',
  image_link: 'Is not a web address starting with http:// or https://',
};

function sameValue(raw: unknown, value: FieldValue | null): boolean {
  if (!Array.isArray(raw) || !Array.isArray(value)) return raw === value;
  const items = raw.filter((item) => !isEmptyValue(item));
  return items.length === value.length && items.every((item, position) => item === value[position]);
}

export function isEmptyValue(raw: unknown): boolean {
  return (
    raw === null ||
    raw === undefined ||
    (typeof raw === 'string' && raw.trim() === '') ||
    (Array.isArray(raw) && raw.length === 0)
  );
}

export function looksLikeImageLink(raw: unknown): boolean {
  const parsed = webAddress.safeParse(raw);
  return parsed.success && IMAGE_PATH.test(new URL(parsed.data).pathname);
}

export function convertValue(type: FieldType, raw: unknown): Conversion {
  if (isEmptyValue(raw)) return { ok: true, value: null, converted: false };
  const parsed = SCHEMAS[type].safeParse(raw);
  if (!parsed.success) return { ok: false, reason: REASONS[type] };
  return { ok: true, value: parsed.data, converted: !sameValue(raw, parsed.data) };
}
