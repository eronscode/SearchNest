import { newId } from '@/shared/ids.js';

export type RejectedRecordProps = {
  id: string;
  importId: string;
  rowNumber: number | null;
  recordId: string | null;
  field: string | null;
  value: string | null;
  reason: string;
  record: Record<string, unknown>;
};

export class RejectedRecord {
  private constructor(private readonly props: RejectedRecordProps) {}

  static create(input: Omit<RejectedRecordProps, 'id'>): RejectedRecord {
    return new RejectedRecord({ id: newId(), ...input });
  }

  get id(): string {
    return this.props.id;
  }

  get importId(): string {
    return this.props.importId;
  }

  get rowNumber(): number | null {
    return this.props.rowNumber;
  }

  get recordId(): string | null {
    return this.props.recordId;
  }

  get field(): string | null {
    return this.props.field;
  }

  get value(): string | null {
    return this.props.value;
  }

  get reason(): string {
    return this.props.reason;
  }

  get record(): Readonly<Record<string, unknown>> {
    return this.props.record;
  }
}
