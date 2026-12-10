import { Command } from '@nestjs/cqrs';

export type WriteRejection = {
  position: number;
  recordId: string | null;
  field: string | null;
  value: string | null;
  reason: string;
};

export type WriteRecordsResult = {
  createdCount: number;
  updatedCount: number;
  rejected: WriteRejection[];
  conversions: Record<string, number>;
};

export class WriteRecordsCommand extends Command<WriteRecordsResult> {
  constructor(
    readonly workspaceId: string,
    readonly indexId: string,
    readonly importId: string | null,
    readonly records: readonly Record<string, unknown>[],
    readonly replacementId?: string,
  ) {
    super();
  }
}
