import { pipeline, type Readable } from 'node:stream';
import streamArray from 'stream-json/streamers/stream-array.js';
import { ImportFailedError } from '@/modules/imports/domain/error/import-failed.error.js';
import { CountingStream } from './counting-stream.js';
import { JsonArrayGuard } from './json-array-guard.js';
import type { ReadRow, RecordReader } from './record-reader.js';

type ArrayItem = { key: number; value: unknown };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export class JsonRecordReader implements RecordReader {
  readonly columns: readonly string[] = [];
  private readonly counter = new CountingStream();

  constructor(private readonly source: Readable) {}

  get bytesRead(): number {
    return this.counter.bytesRead;
  }

  async *rows(): AsyncGenerator<ReadRow> {
    const items = pipeline(
      this.source,
      this.counter,
      new JsonArrayGuard(),
      streamArray.withParserAsStream(),
      () => undefined,
    );

    let rowNumber = 0;
    try {
      for await (const { value } of items as AsyncIterable<ArrayItem>) {
        rowNumber++;
        yield isRecord(value)
          ? { rowNumber, record: value }
          : { rowNumber, problem: 'Is not a record (an object with fields)', raw: { value } };
      }
    } catch (error) {
      if (error instanceof ImportFailedError || this.source.errored) throw error;
      throw new ImportFailedError(
        rowNumber > 0
          ? `The file is not valid JSON after record ${rowNumber}`
          : 'The file is not valid JSON',
      );
    }
  }
}
