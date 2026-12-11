import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from 'typeorm';

@Entity({ schema: 'indexes', name: 'indexes' })
@Index('UQ_indexes_workspace_name', { synchronize: false })
export class IndexEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid' })
  workspaceId!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  status!: string;

  @Column({ type: 'text', unique: true })
  searchIndexName!: string;

  @Column({ type: 'integer', default: 1 })
  fieldsVersion!: number;

  @Column({ type: 'uuid', nullable: true })
  createdByMemberId!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  recordsUpdatedAt!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
