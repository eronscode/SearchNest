import { Transform, type TransformCallback } from 'node:stream';

export class CountingStream extends Transform {
  bytesRead = 0;

  override _transform(chunk: Buffer, _encoding: BufferEncoding, done: TransformCallback): void {
    this.bytesRead += chunk.length;
    done(null, chunk);
  }
}
