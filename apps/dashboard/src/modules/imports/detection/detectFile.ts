import { JSONParser } from '@streamparser/json';
import { FieldDetector } from '@searchnest/fields';
import { parse } from 'csv-parse/browser/esm';
import { type Detection, DetectionError, type FileFormat } from './types';

type Progress = (share: number) => void;

const BYTE_ORDER_MARK = '﻿';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

async function readText(
  file: Blob,
  onChunk: (text: string) => void,
  onProgress?: Progress,
): Promise<void> {
  const reader = file.stream().getReader();
  const decoder = new TextDecoder();
  let read = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    read += value.byteLength;
    onChunk(decoder.decode(value, { stream: true }));
    onProgress?.(file.size === 0 ? 1 : read / file.size);
  }
  const rest = decoder.decode();
  if (rest) onChunk(rest);
}

function result(detector: FieldDetector, rejectedRowCount: number): Detection {
  const fields = detector.result();
  if (fields.length === 0) throw new DetectionError('no-fields');
  return {
    fields,
    rowCount: detector.rowCount + rejectedRowCount,
    rejectedRowCount,
    ignoredNames: detector.ignoredNames,
  };
}

async function detectCsv(file: Blob, onProgress?: Progress): Promise<Detection> {
  const detector = new FieldDetector();
  const parser = parse({ bom: true, skip_empty_lines: true, relax_column_count: true });
  let header: string[] | undefined;
  let rejected = 0;
  let failure: unknown;

  const take = (record: string[]) => {
    if (!header) {
      header = record.map((column) => column.trim());
      const names = header.map((column) => column.toLowerCase());
      const duplicate = header.find((_, position) => names.indexOf(names[position]!) !== position);
      if (duplicate !== undefined) throw new DetectionError('duplicate-column', duplicate);
      return;
    }
    if (record.length !== header.length) {
      rejected++;
      return;
    }
    detector.add(Object.fromEntries(header.map((column, position) => [column, record[position]])));
  };

  parser.on('readable', () => {
    let record: string[] | null;
    try {
      while ((record = parser.read() as string[] | null) !== null) take(record);
    } catch (error) {
      failure ??= error;
    }
  });
  const ended = new Promise<void>((resolve, reject) => {
    parser.on('end', resolve);
    parser.on('error', (error: Error) => reject(new DetectionError('invalid-csv', error.message)));
  });

  let wrote = false;
  await readText(
    file,
    (text) => {
      if (text.length === 0) return;
      wrote = true;
      parser.write(text);
    },
    onProgress,
  );
  if (!wrote) throw new DetectionError('empty');
  parser.end();
  await ended;
  if (failure) throw failure;
  if (!header) throw new DetectionError('empty');
  return result(detector, rejected);
}

async function detectJson(file: Blob, onProgress?: Progress): Promise<Detection> {
  const detector = new FieldDetector();
  const parser = new JSONParser({ paths: ['$.*'], keepStack: false });
  let rejected = 0;
  let started = false;
  let failure: unknown;

  parser.onValue = ({ value }) => {
    if (isRecord(value)) detector.add(value);
    else rejected++;
  };
  parser.onError = (error) => {
    failure ??= new DetectionError('invalid-json', error.message);
  };

  await readText(
    file,
    (text) => {
      if (failure) return;
      let chunk = text;
      if (!started) {
        chunk = chunk.replace(BYTE_ORDER_MARK, '');
        const first = chunk.trimStart()[0];
        if (first === undefined) return;
        if (first !== '[') {
          failure = new DetectionError('not-array');
          return;
        }
        started = true;
      }
      parser.write(chunk);
    },
    onProgress,
  );
  if (!started && !failure) throw new DetectionError('empty');
  if (!failure && !parser.isEnded) parser.end();
  if (failure) throw failure;
  return result(detector, rejected);
}

export const detectFile = (file: Blob, format: FileFormat, onProgress?: Progress) =>
  format === 'csv' ? detectCsv(file, onProgress) : detectJson(file, onProgress);
