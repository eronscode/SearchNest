import { exampleText } from '@searchnest/fields';
import { newId } from '@/shared/ids.js';

export type UnknownFieldStatus = 'open' | 'ignored' | 'added';

export type UnknownFieldProps = {
  id: string;
  indexId: string;
  name: string;
  recordCount: number;
  examples: string[];
  firstImportId: string | null;
  status: UnknownFieldStatus;
};

export class UnknownField {
  static readonly MAX_EXAMPLES = 5;
  static readonly MAX_EXAMPLE_LENGTH = 200;

  private constructor(private readonly props: UnknownFieldProps) {}

  static discover(input: { indexId: string; name: string; importId: string | null }): UnknownField {
    return new UnknownField({
      id: newId(),
      indexId: input.indexId,
      name: input.name,
      recordCount: 0,
      examples: [],
      firstImportId: input.importId,
      status: 'open',
    });
  }

  static restore(props: UnknownFieldProps): UnknownField {
    return new UnknownField({ ...props, examples: [...props.examples] });
  }

  get id(): string {
    return this.props.id;
  }

  get indexId(): string {
    return this.props.indexId;
  }

  get name(): string {
    return this.props.name;
  }

  get recordCount(): number {
    return this.props.recordCount;
  }

  get examples(): readonly string[] {
    return this.props.examples;
  }

  get firstImportId(): string | null {
    return this.props.firstImportId;
  }

  get status(): UnknownFieldStatus {
    return this.props.status;
  }

  seen(recordCount: number, values: readonly unknown[]): void {
    this.props.recordCount += recordCount;
    for (const value of values) {
      if (this.props.examples.length >= UnknownField.MAX_EXAMPLES) break;
      const text = exampleText(value).slice(0, UnknownField.MAX_EXAMPLE_LENGTH);
      if (text && !this.props.examples.includes(text)) this.props.examples.push(text);
    }
  }
}
