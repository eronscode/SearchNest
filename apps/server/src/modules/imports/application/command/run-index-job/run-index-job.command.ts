import { Command } from '@nestjs/cqrs';
import type { ProcessImportOptions } from '@/modules/imports/application/command/process-import/process-import.command.js';

export class RunIndexJobCommand extends Command<void> {
  constructor(
    readonly jobId: string,
    readonly options: ProcessImportOptions = {},
  ) {
    super();
  }
}
