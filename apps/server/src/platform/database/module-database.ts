import type { MixedList } from 'typeorm';

export type ModuleDatabase = {
  schema: string;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  entities: MixedList<Function>;
  migrationsDir: URL;
};
