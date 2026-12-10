import { Readable } from 'node:stream';
import type { FileStorage, UploadTarget } from '@/platform/storage/file-storage.js';

export class InMemoryStorage implements FileStorage {
  private readonly files = new Map<string, Buffer>();
  private readonly uploads = new Map<string, string>();
  private failingReads = 0;

  async createUploadUrl(input: {
    key: string;
    contentType: string;
    expiresInSeconds: number;
  }): Promise<UploadTarget> {
    const url = `https://storage.test/upload/${encodeURIComponent(input.key)}`;
    this.uploads.set(url, input.key);
    return {
      url,
      method: 'PUT',
      headers: { 'Content-Type': input.contentType },
      expiresAt: new Date(Date.now() + input.expiresInSeconds * 1000),
    };
  }

  async createDownloadUrl(input: { key: string }): Promise<string> {
    return `https://storage.test/download/${encodeURIComponent(input.key)}`;
  }

  async stat(key: string): Promise<{ sizeBytes: number } | undefined> {
    const file = this.files.get(key);
    return file ? { sizeBytes: file.length } : undefined;
  }

  async read(key: string): Promise<Readable> {
    if (this.failingReads > 0) {
      this.failingReads--;
      throw new Error('The storage is unavailable');
    }
    const file = this.files.get(key);
    if (!file) throw new Error(`No file at ${key}`);
    return Readable.from([file]);
  }

  async write(key: string, body: Readable): Promise<void> {
    const chunks: Buffer[] = [];
    for await (const chunk of body) chunks.push(Buffer.from(chunk as Buffer));
    this.files.set(key, Buffer.concat(chunks));
  }

  async deletePrefix(prefix: string): Promise<void> {
    for (const key of this.files.keys()) if (key.startsWith(prefix)) this.files.delete(key);
  }

  keys(): string[] {
    return [...this.files.keys()];
  }

  upload(url: string, content: string): void {
    const key = this.uploads.get(url);
    if (!key) throw new Error(`No upload URL ${url}`);
    this.files.set(key, Buffer.from(content));
  }

  text(key: string): string | undefined {
    return this.files.get(key)?.toString('utf8');
  }

  failNextReads(count: number): void {
    this.failingReads = count;
  }

  remove(key: string): void {
    this.files.delete(key);
  }

  clear(): void {
    this.files.clear();
    this.uploads.clear();
    this.failingReads = 0;
  }
}
