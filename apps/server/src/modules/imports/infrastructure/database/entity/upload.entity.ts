import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity({ schema: 'imports', name: 'uploads' })
export class UploadEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  workspaceId!: string;

  @Index()
  @Column({ type: 'uuid' })
  indexId!: string;

  @Column({ type: 'text', unique: true })
  storageKey!: string;

  @Column({ type: 'text' })
  fileName!: string;

  @Column({ type: 'text' })
  format!: string;

  @Column({ type: 'bigint', transformer: { to: (value: number) => value, from: Number } })
  sizeBytes!: number;

  @Column({ type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  usedAt!: Date | null;

  @Column({ type: 'uuid', nullable: true })
  createdByMemberId!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}
