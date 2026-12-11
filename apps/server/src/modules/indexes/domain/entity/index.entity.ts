import { newId } from '@/shared/ids.js';
import {
  FieldsChangedError,
  FieldTypeChangedError,
  IndexNotReadyError,
  InvalidFieldsError,
} from '@/modules/indexes/domain/error/indexes.errors.js';
import { FieldPolicy } from '@/modules/indexes/domain/policy/field.policy.js';
import type { FieldChange } from '@/modules/indexes/domain/value-object/field-change.value-object.js';
import { Field, type FieldDefinition } from './field.entity.js';

export type IndexStatus = 'setting_up' | 'ready';

export type IndexProps = {
  id: string;
  workspaceId: string;
  name: string;
  status: IndexStatus;
  searchIndexName: string;
  fields: Field[];
  fieldsVersion: number;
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
      fieldsVersion: 1,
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
    return this.props.fields.filter((field) => !field.isDeleted);
  }

  get allFields(): readonly Field[] {
    return this.props.fields;
  }

  get fieldsVersion(): number {
    return this.props.fieldsVersion;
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
      this.props.fieldsVersion++;
      return true;
    }

    for (const definition of definitions) {
      const existing = this.fieldNamed(definition.name);
      if (existing && existing.type !== definition.type) {
        throw new FieldTypeChangedError(definition.name);
      }
    }
    const problems = FieldPolicy.additionProblems(this.fields, definitions);
    if (problems.length > 0) throw new InvalidFieldsError(problems);
    const added = definitions.filter((definition) => !this.fieldNamed(definition.name));
    added.forEach((definition) => this.addField(definition));
    if (added.length > 0) this.props.fieldsVersion++;
    return added.length > 0;
  }

  planFieldChange(fieldsVersion: number, definitions: readonly FieldDefinition[]): FieldChange[] {
    if (!this.isReady) throw new IndexNotReadyError();
    if (fieldsVersion !== this.props.fieldsVersion) throw new FieldsChangedError();
    const problems = FieldPolicy.changeProblems(this.fields, definitions);
    if (problems.length > 0) throw new InvalidFieldsError(problems);

    const requested = new Map(definitions.map((field) => [field.name.toLowerCase(), field]));
    const changes: FieldChange[] = [];
    for (const field of this.fields) {
      const definition = requested.get(field.name.toLowerCase());
      if (!definition) changes.push({ change: 'delete', name: field.name, type: field.type });
      else if (definition.type !== field.type) {
        changes.push({ change: 'type', name: field.name, from: field.type, to: definition.type });
      }
    }
    for (const definition of definitions) {
      if (!this.fieldNamed(definition.name)) {
        changes.push({ change: 'add', name: definition.name, type: definition.type });
      }
    }
    return changes;
  }

  fieldsAfter(changes: readonly FieldChange[]): Field[] {
    const copy = Index.restore({
      ...this.props,
      fields: this.props.fields.map((field) => Field.restore({ ...field.snapshot() })),
    });
    copy.applyFieldChange(changes, new Date());
    return [...copy.fields];
  }

  applyFieldChange(changes: readonly FieldChange[], at: Date): void {
    for (const change of changes) {
      const field = this.fieldNamed(change.name);
      if (change.change === 'type') field?.changeType(change.to);
      else if (change.change === 'delete') field?.delete(at);
      else if (!field) this.addField({ name: change.name, type: change.type, isPrimaryKey: false });
    }
    this.props.fieldsVersion++;
  }

  private addField(definition: FieldDefinition): void {
    const key = definition.name.toLowerCase();
    this.props.fields = this.props.fields.filter(
      (field) => !(field.isDeleted && field.name.toLowerCase() === key),
    );
    const position = Math.max(-1, ...this.props.fields.map((field) => field.position)) + 1;
    this.props.fields.push(Field.define(definition, position));
  }

  private fieldNamed(name: string): Field | undefined {
    const key = name.toLowerCase();
    return this.fields.find((field) => field.name.toLowerCase() === key);
  }

  recordsWritten(at: Date): void {
    this.props.recordsUpdatedAt = at;
  }

  startOver(): void {
    this.props.fields = [];
    this.props.fieldsVersion++;
    this.props.status = 'setting_up';
    this.props.recordsUpdatedAt = null;
  }

  hide(at: Date): void {
    this.props.deletedAt ??= at;
  }
}
