import { convertValue } from '@searchnest/fields';
import type { FieldChange } from '@/modules/indexes/domain/value-object/field-change.value-object.js';

export type RewrittenRecord = { document: Record<string, unknown>; cleared: string[] };

export class FieldChangePolicy {
  static rewrite(
    changes: readonly FieldChange[],
    source: Readonly<Record<string, unknown>>,
  ): RewrittenRecord {
    const document = { ...source };
    const cleared: string[] = [];
    for (const change of changes) {
      if (!(change.name in document)) continue;
      if (change.change === 'delete') {
        delete document[change.name];
      } else if (change.change === 'type') {
        const conversion = convertValue(change.to, document[change.name]);
        if (conversion.ok && conversion.value !== null) {
          document[change.name] = conversion.value;
        } else {
          delete document[change.name];
          if (!conversion.ok) cleared.push(change.name);
        }
      }
    }
    return { document, cleared };
  }
}
