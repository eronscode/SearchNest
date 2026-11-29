import { convertValue, exampleText, fieldNameProblem } from '@searchnest/fields';
import type { Field } from '@/modules/indexes/domain/entity/field.entity.js';

export type RecordRejection = { field: string | null; value: string | null; reason: string };

export type ConvertedRecord =
  | {
      ok: true;
      id: string;
      document: Record<string, unknown>;
      convertedFields: string[];
      unknownFields: Record<string, unknown>;
    }
  | { ok: false; recordId: string | null; rejection: RecordRejection };

export class RecordConversionPolicy {
  static readonly MAX_ID_BYTES = 512;
  static readonly MAX_VALUE_TEXT = 200;

  static convert(fields: readonly Field[], raw: Record<string, unknown>): ConvertedRecord {
    const idField = fields.find((field) => field.isId);
    if (!idField) throw new Error('An index with fields always has an ID field');

    const rawId = raw[idField.name];
    const id = convertValue('text', rawId);
    if (!id.ok || id.value === null) {
      return {
        ok: false,
        recordId: null,
        rejection: { field: idField.name, value: null, reason: 'Has no ID' },
      };
    }
    const recordId = String(id.value);
    if (new TextEncoder().encode(recordId).length > RecordConversionPolicy.MAX_ID_BYTES) {
      return {
        ok: false,
        recordId: null,
        rejection: {
          field: idField.name,
          value: RecordConversionPolicy.valueText(recordId),
          reason: 'The ID is too long',
        },
      };
    }

    const document: Record<string, unknown> = {};
    const convertedFields: string[] = [];
    const known = new Set<string>();
    for (const field of fields) {
      known.add(field.name);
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

    const unknownFields: Record<string, unknown> = {};
    for (const [name, value] of Object.entries(raw)) {
      if (known.has(name) || fieldNameProblem(name)) continue;
      unknownFields[name] = value;
      document[name] = value;
    }
    return { ok: true, id: recordId, document, convertedFields, unknownFields };
  }

  private static valueText(raw: unknown): string {
    return exampleText(raw).slice(0, RecordConversionPolicy.MAX_VALUE_TEXT);
  }
}
