import type { Permission } from './permissions.js';

export const can = (granted: readonly string[], permission: Permission): boolean =>
  granted.includes(permission);
