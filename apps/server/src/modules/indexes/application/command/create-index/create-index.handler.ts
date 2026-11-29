import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { Transactions } from '@/platform/database/transactions.js';
import { Index } from '@/modules/indexes/domain/entity/index.entity.js';
import { IndexNameTakenError } from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { CreateIndexCommand } from './create-index.command.js';

@CommandHandler(CreateIndexCommand)
export class CreateIndexHandler implements ICommandHandler<CreateIndexCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  execute(command: CreateIndexCommand): Promise<{ id: string }> {
    return this.transactions.run(async () => {
      if (await this.indexes.nameTaken(command.workspaceId, command.name)) {
        throw new IndexNameTakenError();
      }
      const index = Index.create({
        workspaceId: command.workspaceId,
        name: command.name,
        createdByMemberId: command.memberId,
        searchIndexPrefix: this.config.opensearchIndexPrefix,
      });
      await this.indexes.insert(index);
      return { id: index.id };
    });
  }
}
