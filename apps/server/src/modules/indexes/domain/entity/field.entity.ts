import type { FieldType } from '@searchnest/fields';
import { newId } from '@/shared/ids.js';

export type FieldProps = {
  id: string;
  name: string;
  type: FieldType;
  isPrimaryKey: boolean;
  position: number;
};

export type FieldDefinition = Pick<FieldProps, 'name' | 'type' | 'isPrimaryKey'>;

export class Field {
  private constructor(private readonly props: FieldProps) {}

  static define(definition: FieldDefinition, position: number): Field {
    return new Field({ id: newId(), ...definition, position });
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
}
