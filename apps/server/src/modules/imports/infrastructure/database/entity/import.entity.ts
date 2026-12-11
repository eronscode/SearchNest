import { Column, Entity, Index, PrimaryColumn } from 'typeorm';
import type { FieldChange } from '@/modules/imports/domain/value-object/field-change.value-object.js';
import type { RejectionGroup } from '@/modules/imports/domain/entity/import.entity.js';
import type { UploadEntity } from './upload.entity.js';

@Entity({ schema: 'imports', name: 'imports' })
@Index(['indexId', 'createdAt'])
@Index(['workspaceId', 'createdAt'])
@Index(['uploadId'], { unique: true, where: '"upload_id" IS NOT NULL' })
export class ImportEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  workspaceId!: string;

  @Column({ type: 'uuid' })
  indexId!: string;

  @Column({ type: 'text', default: 'import' })
  kind!: string;

  @Column({ type: 'text', nullable: true })
  source!: string | null;

  @Column({ type: 'boolean', default: false })
  replace!: boolean;

  @Column({ type: 'text' })
  status!: string;

  @Column({ type: 'uuid', nullable: true })
  uploadId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  apiKeyId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  createdByMemberId!: string | null;

  @Column({ type: 'integer', default: 0 })
  receivedCount!: number;

  @Column({ type: 'integer', default: 0 })
  createdCount!: number;

  @Column({ type: 'integer', default: 0 })
  updatedCount!: number;

  @Column({ type: 'integer', default: 0 })
  rejectedCount!: number;

  @Column({
    type: 'bigint',
    default: 0,
    transformer: { to: (value: number) => value, from: Number },
  })
  bytesRead!: number;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  conversions!: Record<string, number>;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  rejections!: RejectionGroup[];

  @Column({ type: 'text', nullable: true })
  failureReason!: string | null;

  @Column({ type: 'text', nullable: true })
  rejectedFileKey!: string | null;

  @Column({ type: 'integer', nullable: true })
  previousRecordCount!: number | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  fieldChanges!: FieldChange[];

  @Column({ type: 'jsonb', default: () => "'{}'" })
  clearedValues!: Record<string, number>;

  @Column({ type: 'timestamptz' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  startedAt!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  finishedAt!: Date | null;

  upload?: UploadEntity;
}
