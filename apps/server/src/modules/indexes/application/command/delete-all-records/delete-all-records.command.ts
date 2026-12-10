import { Command } from '@nestjs/cqrs';

export class DeleteAllRecordsCommand extends Command<{ previousRecordCount: number }> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly jobId: string,
  ) {
    super();
  }
}
