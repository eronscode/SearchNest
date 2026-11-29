import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IndexEntity } from './index.entity.js';

@Entity({ schema: 'indexes', name: 'unknown_fields' })
@Index(['indexId', 'name'], { unique: true })
export class UnknownFieldEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  indexId!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'integer', default: 0 })
  recordCount!: number;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  examples!: string[];

  @Column({ type: 'uuid', nullable: true })
  firstImportId!: string | null;

  @Column({ type: 'text', default: 'open' })
  status!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @ManyToOne(() => IndexEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'index_id' })
  index?: IndexEntity;
}
