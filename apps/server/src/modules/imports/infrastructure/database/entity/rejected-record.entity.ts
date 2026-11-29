import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ImportEntity } from './import.entity.js';

@Entity({ schema: 'imports', name: 'rejected_records' })
@Index(['importId', 'rowNumber'])
export class RejectedRecordEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  importId!: string;

  @Column({ type: 'integer', nullable: true })
  rowNumber!: number | null;

  @Column({ type: 'text', nullable: true })
  recordId!: string | null;

  @Column({ type: 'text', nullable: true })
  field!: string | null;

  @Column({ type: 'text', nullable: true })
  value!: string | null;

  @Column({ type: 'text' })
  reason!: string;

  @Column({ type: 'jsonb' })
  record!: Record<string, unknown>;

  @ManyToOne(() => ImportEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'import_id' })
  import?: ImportEntity;
}
