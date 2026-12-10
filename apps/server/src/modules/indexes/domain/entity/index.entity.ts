import { newId } from '@/shared/ids.js';
import {
  FieldTypeChangedError,
  InvalidFieldsError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import { FieldPolicy } from '@/modules/indexes/domain/policy/field.policy.js';
import { Field, type FieldDefinition } from './field.entity.js';

export type IndexStatus = 'setting_up' | 'ready';

export type IndexProps = {
  id: string;
  workspaceId: string;
  name: string;
  status: IndexStatus;
  searchIndexName: string;
  fields: Field[];
  createdByMemberId: string | null;
  recordsUpdatedAt: Date | null;
  deletedAt: Date | null;
};

export class Index {
  private constructor(private readonly props: IndexProps) {}

  static create(input: {
    workspaceId: string;
    name: string;
    createdByMemberId: string;
    searchIndexPrefix: string;
  }): Index {
    const id = newId();
    return new Index({
      id,
      workspaceId: input.workspaceId,
      name: input.name,
      status: 'setting_up',
      searchIndexName: `${input.searchIndexPrefix}-records-${id}`,
      fields: [],
      createdByMemberId: input.createdByMemberId,
      recordsUpdatedAt: null,
      deletedAt: null,
    });
  }

  static restore(props: IndexProps): Index {
    return new Index({ ...props, fields: [...props.fields] });
  }

  get id(): string {
    return this.props.id;
  }

  get workspaceId(): string {
    return this.props.workspaceId;
  }

  get name(): string {
    return this.props.name;
  }

  get status(): IndexStatus {
    return this.props.status;
  }

  get isReady(): boolean {
    return this.props.status === 'ready';
  }

  get searchIndexName(): string {
    return this.props.searchIndexName;
  }

  get fields(): readonly Field[] {
    return this.props.fields;
  }

  get createdByMemberId(): string | null {
    return this.props.createdByMemberId;
  }

  get recordsUpdatedAt(): Date | null {
    return this.props.recordsUpdatedAt;
  }

  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }

  storageName(jobId: string): string {
    return `${this.props.searchIndexName}-${jobId}`;
  }

  rename(name: string): void {
    this.props.name = name;
  }

  defineFields(definitions: readonly FieldDefinition[]): boolean {
    if (!this.isReady) {
      const problems = FieldPolicy.problems(definitions);
      if (problems.length > 0) throw new InvalidFieldsError(problems);
      this.props.fields = definitions.map((definition, position) =>
        Field.define(definition, position),
      );
      this.props.status = 'ready';
      return true;
    }

    for (const definition of definitions) {
      const existing = this.fieldNamed(definition.name);
      if (existing && existing.type !== definition.type) {
        throw new FieldTypeChangedError(definition.name);
      }
    }
    const problems = FieldPolicy.additionProblems(this.props.fields, definitions);
    if (problems.length > 0) throw new InvalidFieldsError(problems);
    const added = definitions.filter((definition) => !this.fieldNamed(definition.name));
    added.forEach((definition) => {
      this.props.fields.push(Field.define(definition, this.props.fields.length));
    });
    return added.length > 0;
  }

  private fieldNamed(name: string): Field | undefined {
    const key = name.toLowerCase();
    return this.props.fields.find((field) => field.name.toLowerCase() === key);
  }

  recordsWritten(at: Date): void {
    this.props.recordsUpdatedAt = at;
  }

  startOver(): void {
    this.props.fields = [];
    this.props.status = 'setting_up';
    this.props.recordsUpdatedAt = null;
  }

  hide(at: Date): void {
    this.props.deletedAt ??= at;
  }
}
