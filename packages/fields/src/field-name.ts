export const FIELD_NAME_MAX_LENGTH = 100;

export function fieldNameProblem(name: string): string | undefined {
  if (name.trim().length === 0) return 'Enter a field name';
  if (name.length > FIELD_NAME_MAX_LENGTH) {
    return `Use at most ${FIELD_NAME_MAX_LENGTH} characters`;
  }
  if (name.startsWith('_')) return 'A field name cannot start with _';
  if (name.includes('.')) return 'A field name cannot contain a dot';
  if (/\p{Cc}/u.test(name)) return 'A field name cannot contain control characters';
  return undefined;
}
