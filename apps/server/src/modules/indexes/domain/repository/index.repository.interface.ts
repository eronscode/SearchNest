import type { Index } from '@/modules/indexes/domain/entity/index.entity.js';

export interface IndexRepository {
  findById(
    workspaceId: string,
    id: string,
    options?: { lock?: boolean; includeHidden?: boolean },
  ): Promise<Index | undefined>;
  nameTaken(workspaceId: string, name: string, exceptId?: string): Promise<boolean>;
  insert(index: Index): Promise<void>;
  save(index: Index): Promise<void>;
  saveFields(index: Index): Promise<void>;
  delete(index: Index): Promise<void>;
}
