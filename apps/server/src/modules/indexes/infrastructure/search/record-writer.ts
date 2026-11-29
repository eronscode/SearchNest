import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Client } from '@opensearch-project/opensearch';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';

export type RecordToWrite = { id: string; document: Record<string, unknown> };

export type WriteOutcome = 'created' | 'updated' | 'failed';

type BulkItem = { index?: { _id?: string; result?: string; error?: { reason?: string } } };

@Injectable()
export class RecordWriter {
  private readonly logger = new Logger(RecordWriter.name);

  constructor(@Inject(OPENSEARCH) private readonly client: Client) {}

  async write(indexName: string, records: readonly RecordToWrite[]): Promise<WriteOutcome[]> {
    if (records.length === 0) return [];
    const { body } = await this.client.bulk({
      index: indexName,
      body: records.flatMap(({ id, document }) => [{ index: { _id: id } }, document]),
    });
    return (body.items as BulkItem[]).map(({ index: item }) => {
      if (item?.result === 'created' || item?.result === 'updated') return item.result;
      this.logger.error(`Writing record ${item?._id} failed: ${item?.error?.reason}`);
      return 'failed';
    });
  }
}
