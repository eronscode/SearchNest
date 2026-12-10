export type RecordItem = { id: string; values: Record<string, unknown> };

export type RecordPage = { records: RecordItem[]; total: number; next: string | null };
