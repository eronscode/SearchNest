import { Inject, Injectable } from '@nestjs/common';
import type { Client } from '@opensearch-project/opensearch';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';
import type { Field } from '@/modules/indexes/domain/entity/field.entity.js';
import { searchIndexMapping } from './search-index-mapping.js';

@Injectable()
export class SearchIndexes {
  constructor(@Inject(OPENSEARCH) private readonly client: Client) {}

  async recreate(name: string, fields: readonly Field[]): Promise<void> {
    await this.client.indices.delete({ index: name, ignore_unavailable: true });
    await this.client.indices.create({
      index: name,
      body: { mappings: searchIndexMapping(fields) as never },
    });
  }

  async recordCounts(names: readonly string[]): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    if (names.length === 0) return counts;
    const { body } = await this.client.msearch({
      body: names.flatMap((name) => [
        { index: name, ignore_unavailable: true },
        { size: 0, track_total_hits: true },
      ]),
    });
    body.responses.forEach((response, position) => {
      const total = 'hits' in response ? response.hits.total : undefined;
      const count = typeof total === 'number' ? total : (total?.value ?? 0);
      counts.set(names[position]!, count);
    });
    return counts;
  }
}
