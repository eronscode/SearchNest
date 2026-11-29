import { pipeline, type Readable } from 'node:stream';
import { CsvError, parse } from 'csv-parse';
import { ImportFailedError } from '@/modules/imports/domain/error/import-failed.error.js';
import { CountingStream } from './counting-stream.js';
import type { ReadRow, RecordReader } from './record-reader.js';

type ParsedRow = { record: string[]; info: { lines: number } };

export class CsvRecordReader implements RecordReader {
  private readonly counter = new CountingStream();
  private header: string[] = [];

  constructor(private readonly source: Readable) {}

  get bytesRead(): number {
    return this.counter.bytesRead;
  }

  get columns(): readonly string[] {
    return this.header;
  }

  async *rows(): AsyncGenerator<ReadRow> {
    const rows = pipeline(
      this.source,
      this.counter,
      parse({ bom: true, skip_empty_lines: true, relax_column_count: true, info: true }),
      () => undefined,
    );

    try {
      for await (const { record, info } of rows as AsyncIterable<ParsedRow>) {
        if (this.header.length === 0) {
          this.header = this.readHeader(record);
          continue;
        }
        yield this.toRow(record, info.lines);
      }
    } catch (error) {
      if (error instanceof CsvError) {
        throw new ImportFailedError(`The file is not valid CSV: ${error.message}`);
      }
      throw error;
    }
    if (this.header.length === 0) throw new ImportFailedError('The file is empty');
  }

  private readHeader(record: string[]): string[] {
    const header = record.map((column) => column.trim());
    const duplicate = header.find((column, position) => header.indexOf(column) !== position);
    if (duplicate !== undefined) {
      throw new ImportFailedError(`The column "${duplicate}" appears twice in the header row`);
    }
    return header;
  }

  private toRow(record: string[], rowNumber: number): ReadRow {
    const raw = Object.fromEntries(
      this.header.map((column, position) => [column, record[position] ?? '']),
    );
    if (record.length === this.header.length) return { rowNumber, record: raw };
    return {
      rowNumber,
      problem: `Has ${record.length} values, but the header has ${this.header.length}`,
      raw,
    };
  }
}
