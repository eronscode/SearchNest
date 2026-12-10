import { Command } from '@nestjs/cqrs';
import type { IndexJobKind } from '@/modules/imports/domain/entity/import.entity.js';

export class QueueIndexJobCommand extends Command<{ id: string }> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly memberId: string,
    readonly kind: Exclude<IndexJobKind, 'delete_index'>,
  ) {
    super();
  }
}
