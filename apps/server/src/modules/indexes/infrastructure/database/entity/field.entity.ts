import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { IndexEntity } from './index.entity.js';

@Entity({ schema: 'indexes', name: 'fields' })
@Index(['indexId', 'name'], { unique: true, where: '"deleted_at" IS NULL' })
@Index(['indexId'], { unique: true, where: '"is_primary_key"' })
export class FieldEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  indexId!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  type!: string;

  @Column({ type: 'boolean', default: false })
  isPrimaryKey!: boolean;

  @Column({ type: 'integer' })
  position!: number;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @ManyToOne(() => IndexEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'index_id' })
  index?: IndexEntity;
}
