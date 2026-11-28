export interface RoleRepository {
  builtInRoleId(roleKey: string): Promise<string>;
}
