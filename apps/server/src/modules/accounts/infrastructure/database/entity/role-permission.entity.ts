import type { Permission } from '@searchnest/authorization';
import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { RoleEntity } from './role.entity.js';

@Entity({ schema: 'accounts', name: 'role_permissions' })
export class RolePermissionEntity {
  @PrimaryColumn('uuid')
  roleId!: string;

  @PrimaryColumn('text')
  permission!: Permission;

  @ManyToOne(() => RoleEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'role_id' })
  role?: RoleEntity;
}
