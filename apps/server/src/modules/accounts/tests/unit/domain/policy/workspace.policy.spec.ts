import { describe, expect, it } from 'vitest';
import { WorkspacePolicy } from '@/modules/accounts/domain/policy/workspace.policy.js';

describe('WorkspacePolicy', () => {
  it('lets a Member create one workspace', () => {
    expect(WorkspacePolicy.canCreate(0)).toBe(true);
    expect(WorkspacePolicy.canCreate(1)).toBe(false);
  });
});
