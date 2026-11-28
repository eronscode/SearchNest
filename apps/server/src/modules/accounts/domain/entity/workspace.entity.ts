import { newId } from '@/shared/ids.js';

export type WorkspaceProps = { id: string; name: string; createdByMemberId: string | null };

export class Workspace {
  private constructor(private readonly props: WorkspaceProps) {}

  static create(input: { name: string; createdByMemberId: string }): Workspace {
    return new Workspace({ id: newId(), ...input });
  }

  static restore(props: WorkspaceProps): Workspace {
    return new Workspace({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get createdByMemberId(): string | null {
    return this.props.createdByMemberId;
  }

  rename(name: string): void {
    this.props.name = name;
  }
}
