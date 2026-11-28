export class WorkspaceMember {
  private constructor(
    readonly workspaceId: string,
    readonly memberId: string,
    readonly roleId: string,
  ) {}

  static join(input: { workspaceId: string; memberId: string; roleId: string }): WorkspaceMember {
    return new WorkspaceMember(input.workspaceId, input.memberId, input.roleId);
  }
}
