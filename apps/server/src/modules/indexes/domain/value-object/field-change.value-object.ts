import type { FieldType } from '@searchnest/fields';

export type FieldChange =
  | { change: 'type'; name: string; from: FieldType; to: FieldType }
  | { change: 'delete'; name: string; type: FieldType }
  | { change: 'add'; name: string; type: FieldType };

export function rewritesRecords(changes: readonly FieldChange[]): boolean {
  return changes.some((change) => change.change !== 'add');
}
