import { Inject, Injectable } from '@nestjs/common';
import type { Client } from '@opensearch-project/opensearch';
import { OPENSEARCH } from '@/platform/opensearch/opensearch.module.js';
import type { Field } from '@/modules/indexes/domain/entity/field.entity.js';
import { searchIndexMapping } from './search-index-mapping.js';

export type BrowsePage = {
  total: number;
  hits: { id: string; source: Record<string, unknown>; sort: unknown[] }[];
};

@Injectable()
export class SearchIndexes {
  constructor(@Inject(OPENSEARCH) private readonly client: Client) {}

  async createBehind(alias: string, storage: string, fields: readonly Field[]): Promise<void> {
    await this.removeAll(alias);
    await this.client.indices.create({
      index: storage,
      body: { mappings: searchIndexMapping(fields) as never, aliases: { [alias]: {} } },
    });
  }

  async ensure(alias: string, storage: string, fields: readonly Field[]): Promise<void> {
    if ((await this.storagesBehind(alias)).length === 0) {
      await this.createBehind(alias, storage, fields);
      return;
    }
    await this.client.indices.putMapping({
      index: alias,
      body: searchIndexMapping(fields) as never,
    });
  }

  async createSpare(storage: string, fields: readonly Field[]): Promise<void> {
    await this.client.indices.delete({ index: storage, ignore_unavailable: true });
    await this.client.indices.create({
      index: storage,
      body: { mappings: searchIndexMapping(fields) as never },
    });
  }

  async swap(alias: string, storage: string): Promise<void> {
    const previous = await this.storagesBehind(alias);
    await this.client.indices.updateAliases({
      body: {
        actions: [
          ...previous.map((index) => ({ remove: { index, alias } })),
          { add: { index: storage, alias } },
        ],
      },
    });
    const old = previous.filter((index) => index !== storage);
    if (old.length > 0) await this.client.indices.delete({ index: old.join(',') });
  }

  async refresh(name: string): Promise<void> {
    await this.client.indices.refresh({ index: name, ignore_unavailable: true });
  }

  async moveAlias(alias: string, storages: readonly string[]): Promise<string[]> {
    const previous = await this.storagesBehind(alias);
    await this.client.indices.updateAliases({
      body: {
        actions: [
          ...previous.map((index) => ({ remove: { index, alias } })),
          ...storages.map((index) => ({ add: { index, alias } })),
        ],
      },
    });
    return previous.filter((index) => !storages.includes(index));
  }

  async deleteStorages(storages: readonly string[]): Promise<void> {
    if (storages.length === 0) return;
    await this.client.indices.delete({ index: storages.join(','), ignore_unavailable: true });
  }

  async discard(alias: string, storage: string): Promise<void> {
    if ((await this.storagesBehind(alias)).includes(storage)) return;
    await this.client.indices.delete({ index: storage, ignore_unavailable: true });
  }

  async removeAll(alias: string): Promise<void> {
    const { body } = await this.client.indices.get({
      index: `${alias}-*`,
      ignore_unavailable: true,
      allow_no_indices: true,
    });
    const storages = Object.keys(body);
    if (storages.length > 0) await this.client.indices.delete({ index: storages.join(',') });
  }

  async recordCount(alias: string): Promise<number> {
    return (await this.recordCounts([alias])).get(alias) ?? 0;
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

  async browse(
    alias: string,
    options: { search?: string; after?: unknown[]; size: number },
  ): Promise<BrowsePage> {
    const { body } = await this.client.search({
      index: alias,
      ignore_unavailable: true,
      body: {
        size: options.size,
        track_total_hits: true,
        query: options.search
          ? {
              simple_query_string: {
                query: options.search,
                lenient: true,
                default_operator: 'and',
              },
            }
          : { match_all: {} },
        sort: options.search ? [{ _score: 'desc' }, { _id: 'asc' }] : [{ _id: 'asc' }],
        ...(options.after && { search_after: options.after }),
      } as never,
    });
    const total = body.hits.total;
    return {
      total: typeof total === 'number' ? total : (total?.value ?? 0),
      hits: body.hits.hits.map((hit) => ({
        id: String(hit._id),
        source: (hit._source ?? {}) as Record<string, unknown>,
        sort: hit.sort ?? [],
      })),
    };
  }

  private async storagesBehind(alias: string): Promise<string[]> {
    const { body } = await this.client.indices.getAlias({ name: alias }, { ignore: [404] });
    return Object.keys(body ?? {}).filter((index) => index !== 'error' && index !== 'status');
  }
}
