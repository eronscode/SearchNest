export type WriteMessage = { type: 'import'; importId: string };

export function readWriteMessage(body: string): WriteMessage | undefined {
  let message: unknown;
  try {
    message = JSON.parse(body);
  } catch {
    return undefined;
  }
  if (typeof message !== 'object' || message === null) return undefined;
  const { type, importId } = message as Record<string, unknown>;
  return type === 'import' && typeof importId === 'string' ? { type, importId } : undefined;
}
