import type { UnknownField } from '@/modules/indexes/domain/entity/unknown-field.entity.js';

export interface UnknownFieldRepository {
  findByNames(
    indexId: string,
    names: readonly string[],
    options?: { lock?: boolean },
  ): Promise<UnknownField[]>;
  save(fields: readonly UnknownField[]): Promise<void>;
}
