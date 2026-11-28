import { describe, expect, it } from 'vitest';
import { can } from '../src/can.js';
import { ALL_PERMISSIONS, Permission } from '../src/permissions.js';
import { BUILT_IN_ROLES } from '../src/roles.js';

describe('built-in roles', () => {
  it('gives the owner every permission', () => {
    expect(BUILT_IN_ROLES.owner.permissions).toEqual(ALL_PERMISSIONS);
  });

  it('lets only the owner delete the workspace', () => {
    for (const [key, role] of Object.entries(BUILT_IN_ROLES)) {
      expect(can(role.permissions, Permission.WorkspaceDelete)).toBe(key === 'owner');
    }
  });

  it('keeps the viewer read-only', () => {
    expect(
      BUILT_IN_ROLES.viewer.permissions.every((permission) => permission.endsWith(':read')),
    ).toBe(true);
  });

  it('lets editors work on indexes, imports and search pages but not the team or keys', () => {
    const editor = BUILT_IN_ROLES.editor.permissions;
    expect(can(editor, Permission.IndexesManage)).toBe(true);
    expect(can(editor, Permission.ImportsCreate)).toBe(true);
    expect(can(editor, Permission.SearchPagesManage)).toBe(true);
    expect(can(editor, Permission.MembersInvite)).toBe(false);
    expect(can(editor, Permission.ApiKeysManage)).toBe(false);
  });

  it('has no duplicate permissions', () => {
    for (const role of Object.values(BUILT_IN_ROLES)) {
      expect(new Set(role.permissions).size).toBe(role.permissions.length);
    }
  });
});
