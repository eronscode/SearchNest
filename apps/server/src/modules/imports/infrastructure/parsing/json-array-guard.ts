import { Transform, type TransformCallback } from 'node:stream';
import { ImportFailedError } from '@/modules/imports/domain/error/import-failed.error.js';

const BYTE_ORDER_MARK = 0xfeff;
const OPENING_BRACKET = '[';

export class JsonArrayGuard extends Transform {
  private checked = false;

  constructor() {
    super({ decodeStrings: false, encoding: 'utf8' });
    this.setDefaultEncoding('utf8');
  }

  override _transform(
    chunk: Buffer | string,
    _encoding: BufferEncoding,
    done: TransformCallback,
  ): void {
    const text = chunk.toString();
    if (!this.checked) {
      const start = [...text].find(
        (character) => character.codePointAt(0) !== BYTE_ORDER_MARK && character.trim() !== '',
      );
      if (start !== undefined) {
        this.checked = true;
        if (start !== OPENING_BRACKET) {
          done(new ImportFailedError('The file must be a JSON array of records'));
          return;
        }
      }
    }
    done(null, text);
  }
}
