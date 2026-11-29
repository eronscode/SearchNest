import { Command } from '@nestjs/cqrs';

export type ProcessImportOptions = { lastAttempt?: boolean; signal?: AbortSignal };

export class ProcessImportCommand extends Command<void> {
  constructor(
    readonly importId: string,
    readonly options: ProcessImportOptions = {},
  ) {
    super();
  }
}
