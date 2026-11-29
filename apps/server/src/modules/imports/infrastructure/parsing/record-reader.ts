export type ReadRow =
  | { rowNumber: number; record: Record<string, unknown> }
  | { rowNumber: number; problem: string; raw: Record<string, unknown> };

export interface RecordReader {
  readonly bytesRead: number;
  readonly columns: readonly string[];
  rows(): AsyncGenerator<ReadRow>;
}
