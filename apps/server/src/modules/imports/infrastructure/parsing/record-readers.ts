import type { Readable } from 'node:stream';
import { Injectable } from '@nestjs/common';
import type { UploadFormat } from '@/modules/imports/domain/value-object/upload-format.value-object.js';
import { CsvRecordReader } from './csv-record-reader.js';
import { JsonRecordReader } from './json-record-reader.js';
import type { RecordReader } from './record-reader.js';

@Injectable()
export class RecordReaders {
  open(source: Readable, format: UploadFormat): RecordReader {
    return format.name === 'csv' ? new CsvRecordReader(source) : new JsonRecordReader(source);
  }
}
