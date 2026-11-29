import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import {
  IndexNameTakenError,
  IndexNotFoundError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { RenameIndexCommand } from './rename-index.command.js';

@CommandHandler(RenameIndexCommand)
export class RenameIndexHandler implements ICommandHandler<RenameIndexCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
  ) {}

  execute(command: RenameIndexCommand): Promise<void> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
      });
      if (!index) throw new IndexNotFoundError();
      if (await this.indexes.nameTaken(command.workspaceId, command.name, index.id)) {
        throw new IndexNameTakenError();
      }
      index.rename(command.name);
      await this.indexes.save(index);
    });
  }
}
