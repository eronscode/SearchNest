import { AccountsModule, accountsDatabase } from '@/modules/accounts/index.js';
import { ApiKeysModule, apiKeysDatabase } from '@/modules/api-keys/index.js';
import { ImportsJobsModule, ImportsModule, importsDatabase } from '@/modules/imports/index.js';
import { IndexesModule, indexesDatabase } from '@/modules/indexes/index.js';
import { InsightsModule, insightsDatabase } from '@/modules/insights/index.js';
import { SearchModule } from '@/modules/search/index.js';
import { SearchPagesModule, searchPagesDatabase } from '@/modules/search-pages/index.js';
import type { ModuleDatabase } from '@/platform/database/module-database.js';

export const businessModules = [
  AccountsModule,
  ApiKeysModule,
  IndexesModule,
  ImportsModule,
  SearchModule,
  SearchPagesModule,
  InsightsModule,
];

export const workerModules = [ImportsJobsModule];

export const moduleDatabases: Readonly<Record<string, ModuleDatabase>> = {
  accounts: accountsDatabase,
  'api-keys': apiKeysDatabase,
  indexes: indexesDatabase,
  imports: importsDatabase,
  'search-pages': searchPagesDatabase,
  insights: insightsDatabase,
};
