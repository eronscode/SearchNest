export class WorkspacePolicy {
  static readonly MAX_CREATED_PER_MEMBER = 1;

  static canCreate(workspacesCreatedByMember: number): boolean {
    return workspacesCreatedByMember < WorkspacePolicy.MAX_CREATED_PER_MEMBER;
  }
}
