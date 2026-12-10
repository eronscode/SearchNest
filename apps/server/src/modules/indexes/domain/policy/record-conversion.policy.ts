import { convertValue, exampleText } from '@searchnest/fields';
import type { Field } from '@/modules/indexes/domain/entity/field.entity.js';

export type RecordRejection = { field: string | null; value: string | null; reason: string };

export type ConvertedRecord =
  | {
      ok: true;
      id: string;
      document: Record<string, unknown>;
      convertedFields: string[];
    }
  | { ok: false; recordId: string | null; rejection: RecordRejection };

export class RecordConversionPolicy {
  static readonly MAX_ID_BYTES = 512;
  static readonly MAX_VALUE_TEXT = 200;

  static convert(fields: readonly Field[], raw: Record<string, unknown>): ConvertedRecord {
    const primaryKey = fields.find((field) => field.isPrimaryKey);
    if (!primaryKey) throw new Error('An index with fields always has a primary key');

    const rawId = raw[primaryKey.name];
    const id = convertValue('text', rawId);
    if (!id.ok || id.value === null) {
      return {
        ok: false,
        recordId: null,
        rejection: { field: primaryKey.name, value: null, reason: 'Has no primary key' },
      };
    }
    const recordId = String(id.value);
    if (new TextEncoder().encode(recordId).length > RecordConversionPolicy.MAX_ID_BYTES) {
      return {
        ok: false,
        recordId: null,
        rejection: {
          field: primaryKey.name,
          value: RecordConversionPolicy.valueText(recordId),
          reason: 'The primary key is too long',
        },
      };
    }

    const document: Record<string, unknown> = {};
    const convertedFields: string[] = [];
    for (const field of fields) {
      const value = raw[field.name];
      const conversion = convertValue(field.type, value);
      if (!conversion.ok) {
        return {
          ok: false,
          recordId,
          rejection: {
            field: field.name,
            value: RecordConversionPolicy.valueText(value),
            reason: conversion.reason,
          },
        };
      }
      if (conversion.value === null) continue;
      document[field.name] = conversion.value;
      if (conversion.converted) convertedFields.push(field.name);
    }

    return { ok: true, id: recordId, document, convertedFields };
  }

  private static valueText(raw: unknown): string {
    return exampleText(raw).slice(0, RecordConversionPolicy.MAX_VALUE_TEXT);
  }
}
