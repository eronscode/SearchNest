import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Transactions } from '@/platform/database/transactions.js';
import { IndexNotFoundError } from '@/modules/indexes/domain/error/indexes.errors.js';
import type { IndexRepository } from '@/modules/indexes/domain/repository/index.repository.interface.js';
import type { FieldChange } from '@/modules/indexes/domain/value-object/field-change.value-object.js';
import { INDEX_REPOSITORY } from '@/modules/indexes/indexes.tokens.js';
import { PlanFieldChangeCommand } from './plan-field-change.command.js';

@CommandHandler(PlanFieldChangeCommand)
export class PlanFieldChangeHandler implements ICommandHandler<PlanFieldChangeCommand> {
  constructor(
    private readonly transactions: Transactions,
    @Inject(INDEX_REPOSITORY) private readonly indexes: IndexRepository,
  ) {}

  execute(command: PlanFieldChangeCommand): Promise<FieldChange[]> {
    return this.transactions.run(async () => {
      const index = await this.indexes.findById(command.workspaceId, command.indexId, {
        lock: true,
      });
      if (!index) throw new IndexNotFoundError();
      return index.planFieldChange(command.fieldsVersion, command.fields);
    });
  }
}
