import type { OnApplicationShutdown } from '@nestjs/common';
import { Global, Inject, Module } from '@nestjs/common';
import { Client } from '@opensearch-project/opensearch';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';

export const OPENSEARCH = Symbol('OPENSEARCH');

@Global()
@Module({
  providers: [
    {
      provide: OPENSEARCH,
      inject: [CONFIG],
      useFactory: (config: Config) => new Client({ node: config.opensearchUrl }),
    },
  ],
  exports: [OPENSEARCH],
})
export class OpenSearchModule implements OnApplicationShutdown {
  constructor(@Inject(OPENSEARCH) private readonly client: Client) {}

  async onApplicationShutdown(): Promise<void> {
    await this.client.close();
  }
}
