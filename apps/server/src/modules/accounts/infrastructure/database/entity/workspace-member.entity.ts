import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { MemberEntity } from './member.entity.js';
import { RoleEntity } from './role.entity.js';
import { WorkspaceEntity } from './workspace.entity.js';

@Entity({ schema: 'accounts', name: 'workspace_members' })
export class WorkspaceMemberEntity {
  @PrimaryColumn('uuid')
  workspaceId!: string;

  @Index()
  @PrimaryColumn('uuid')
  memberId!: string;

  @Index()
  @Column({ type: 'uuid' })
  roleId!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @ManyToOne(() => WorkspaceEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workspace_id' })
  workspace?: WorkspaceEntity;

  @ManyToOne(() => MemberEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'member_id' })
  member?: MemberEntity;

  @ManyToOne(() => RoleEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'role_id' })
  role?: RoleEntity;
}
