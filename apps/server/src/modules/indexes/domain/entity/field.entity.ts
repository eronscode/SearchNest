import type { FieldType } from '@searchnest/fields';
import { newId } from '@/shared/ids.js';

export type FieldProps = {
  id: string;
  name: string;
  type: FieldType;
  isId: boolean;
  position: number;
};

export type FieldDefinition = Pick<FieldProps, 'name' | 'type' | 'isId'>;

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

  get isId(): boolean {
    return this.props.isId;
  }

  get position(): number {
    return this.props.position;
  }
}
