import type { FieldChange } from '@/modules/imports/domain/value-object/field-change.value-object.js';
import { newId } from '@/shared/ids.js';
import { ImportPolicy } from '@/modules/imports/domain/policy/import.policy.js';
import type { Upload } from './upload.entity.js';

export type ImportStatus = 'queued' | 'processing' | 'succeeded' | 'failed';
export type ImportSource = 'file' | 'api';
export type ImportKind =
  'import' | 'delete_records' | 'start_over' | 'delete_index' | 'change_fields';
export type IndexJobKind = Exclude<ImportKind, 'import'>;
export type RejectionGroup = { field: string | null; reason: string; count: number };

export type ImportProps = {
  id: string;
  workspaceId: string;
  indexId: string;
  kind: ImportKind;
  source: ImportSource | null;
  replace: boolean;
  status: ImportStatus;
  uploadId: string | null;
  apiKeyId: string | null;
  createdByMemberId: string | null;
  receivedCount: number;
  createdCount: number;
  updatedCount: number;
  rejectedCount: number;
  bytesRead: number;
  conversions: Record<string, number>;
  rejections: RejectionGroup[];
  failureReason: string | null;
  rejectedFileKey: string | null;
  previousRecordCount: number | null;
  fieldChanges: FieldChange[];
  clearedValues: Record<string, number>;
  createdAt: Date;
  startedAt: Date | null;
  finishedAt: Date | null;
};

export type RebuildBatch = {
  total: number;
  processed: number;
  rewritten: number;
  cleared: Readonly<Record<string, number>>;
};

export type ImportBatch = {
  receivedCount: number;
  createdCount: number;
  updatedCount: number;
  rejected: readonly { field: string | null; reason: string }[];
  conversions: Readonly<Record<string, number>>;
  bytesRead: number;
};

export class Import {
  private constructor(private readonly props: ImportProps) {}

  static fromUpload(upload: Upload, memberId: string, now: Date, replace = false): Import {
    return Import.queued({
      workspaceId: upload.workspaceId,
      indexId: upload.indexId,
      kind: 'import',
      source: 'file',
      replace,
      uploadId: upload.id,
      createdByMemberId: memberId,
      createdAt: now,
    });
  }

  static forFieldChange(
    changes: readonly FieldChange[],
    input: { workspaceId: string; indexId: string; memberId: string; now: Date },
  ): Import {
    const job = Import.forIndex('change_fields', input);
    job.props.fieldChanges = changes.map((change) => ({ ...change }));
    return job;
  }

  static forIndex(
    kind: IndexJobKind,
    input: { workspaceId: string; indexId: string; memberId: string; now: Date },
  ): Import {
    return Import.queued({
      workspaceId: input.workspaceId,
      indexId: input.indexId,
      kind,
      source: null,
      replace: false,
      uploadId: null,
      createdByMemberId: input.memberId,
      createdAt: input.now,
    });
  }

  private static queued(
    input: Pick<
      ImportProps,
      | 'workspaceId'
      | 'indexId'
      | 'kind'
      | 'source'
      | 'replace'
      | 'uploadId'
      | 'createdByMemberId'
      | 'createdAt'
    >,
  ): Import {
    return new Import({
      ...input,
      id: newId(),
      status: 'queued',
      apiKeyId: null,
      receivedCount: 0,
      createdCount: 0,
      updatedCount: 0,
      rejectedCount: 0,
      bytesRead: 0,
      conversions: {},
      rejections: [],
      failureReason: null,
      rejectedFileKey: null,
      previousRecordCount: null,
      fieldChanges: [],
      clearedValues: {},
      startedAt: null,
      finishedAt: null,
    });
  }

  static restore(props: ImportProps): Import {
    return new Import({
      ...props,
      conversions: { ...props.conversions },
      rejections: props.rejections.map((group) => ({ ...group })),
      fieldChanges: props.fieldChanges.map((change) => ({ ...change })),
      clearedValues: { ...props.clearedValues },
    });
  }

  get id(): string {
    return this.props.id;
  }

  get workspaceId(): string {
    return this.props.workspaceId;
  }

  get indexId(): string {
    return this.props.indexId;
  }

  get kind(): ImportKind {
    return this.props.kind;
  }

  get source(): ImportSource | null {
    return this.props.source;
  }

  get replace(): boolean {
    return this.props.replace;
  }

  get status(): ImportStatus {
    return this.props.status;
  }

  get isFinished(): boolean {
    return this.props.status === 'succeeded' || this.props.status === 'failed';
  }

  get uploadId(): string | null {
    return this.props.uploadId;
  }

  get apiKeyId(): string | null {
    return this.props.apiKeyId;
  }

  get createdByMemberId(): string | null {
    return this.props.createdByMemberId;
  }

  get receivedCount(): number {
    return this.props.receivedCount;
  }

  get createdCount(): number {
    return this.props.createdCount;
  }

  get updatedCount(): number {
    return this.props.updatedCount;
  }

  get rejectedCount(): number {
    return this.props.rejectedCount;
  }

  get bytesRead(): number {
    return this.props.bytesRead;
  }

  get conversions(): Readonly<Record<string, number>> {
    return this.props.conversions;
  }

  get rejections(): readonly RejectionGroup[] {
    return this.props.rejections;
  }

  get failureReason(): string | null {
    return this.props.failureReason;
  }

  get rejectedFileKey(): string | null {
    return this.props.rejectedFileKey;
  }

  get previousRecordCount(): number | null {
    return this.props.previousRecordCount;
  }

  get fieldChanges(): readonly FieldChange[] {
    return this.props.fieldChanges;
  }

  get clearedValues(): Readonly<Record<string, number>> {
    return this.props.clearedValues;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get startedAt(): Date | null {
    return this.props.startedAt;
  }

  get finishedAt(): Date | null {
    return this.props.finishedAt;
  }

  start(now: Date): boolean {
    if (this.isFinished) return false;
    Object.assign(this.props, {
      status: 'processing',
      receivedCount: 0,
      createdCount: 0,
      updatedCount: 0,
      rejectedCount: 0,
      bytesRead: 0,
      conversions: {},
      rejections: [],
      failureReason: null,
      rejectedFileKey: null,
      previousRecordCount: null,
      clearedValues: {},
      startedAt: now,
      finishedAt: null,
    } satisfies Partial<ImportProps>);
    return true;
  }

  recordBatch(batch: ImportBatch): void {
    this.props.receivedCount += batch.receivedCount;
    this.props.createdCount += batch.createdCount;
    this.props.updatedCount += batch.updatedCount;
    this.props.rejectedCount += batch.rejected.length;
    this.props.bytesRead = batch.bytesRead;
    for (const [field, count] of Object.entries(batch.conversions)) {
      this.props.conversions[field] = (this.props.conversions[field] ?? 0) + count;
    }
    for (const { field, reason } of batch.rejected) {
      const group = this.props.rejections.find(
        (known) => known.field === field && known.reason === reason,
      );
      if (group) group.count++;
      else if (this.props.rejections.length < ImportPolicy.MAX_REJECTION_GROUPS) {
        this.props.rejections.push({ field, reason, count: 1 });
      }
    }
  }

  recordRebuild(batch: RebuildBatch): void {
    this.props.previousRecordCount = batch.total;
    this.props.receivedCount += batch.processed;
    this.props.updatedCount += batch.rewritten;
    for (const [field, count] of Object.entries(batch.cleared)) {
      this.props.clearedValues[field] = (this.props.clearedValues[field] ?? 0) + count;
    }
  }

  succeed(
    now: Date,
    outcome: { rejectedFileKey?: string | null; previousRecordCount?: number | null } = {},
  ): void {
    this.props.status = 'succeeded';
    this.props.rejectedFileKey = outcome.rejectedFileKey ?? null;
    this.props.previousRecordCount = outcome.previousRecordCount ?? null;
    this.props.finishedAt = now;
  }

  fail(now: Date, reason: string): void {
    this.props.status = 'failed';
    this.props.failureReason = reason;
    this.props.finishedAt = now;
  }
}
