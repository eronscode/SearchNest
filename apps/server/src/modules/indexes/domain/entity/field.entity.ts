import type { FieldType } from '@searchnest/fields';
import { newId } from '@/shared/ids.js';

export type FieldProps = {
  id: string;
  name: string;
  type: FieldType;
  isPrimaryKey: boolean;
  position: number;
  deletedAt: Date | null;
};

export type FieldDefinition = Pick<FieldProps, 'name' | 'type' | 'isPrimaryKey'>;

export class Field {
  private constructor(private readonly props: FieldProps) {}

  static define(definition: FieldDefinition, position: number): Field {
    return new Field({ id: newId(), ...definition, position, deletedAt: null });
  }

  static restore(props: FieldProps): Field {
    return new Field({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get type(): FieldType {
    return this.props.type;
  }

  get isPrimaryKey(): boolean {
    return this.props.isPrimaryKey;
  }

  get position(): number {
    return this.props.position;
  }

  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }

  get isDeleted(): boolean {
    return this.props.deletedAt !== null;
  }

  snapshot(): FieldProps {
    return { ...this.props };
  }

  changeType(type: FieldType): void {
    this.props.type = type;
  }

  delete(at: Date): void {
    this.props.deletedAt ??= at;
  }
}
