import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';

const current = new AsyncLocalStorage<EntityManager>();

@Injectable()
export class Transactions {
  constructor(private readonly dataSource: DataSource) {}

  static isActive(): boolean {
    return current.getStore() !== undefined;
  }

  run<T>(work: () => Promise<T>): Promise<T> {
    if (current.getStore()) return work();
    return this.dataSource.transaction((manager) => current.run(manager, work));
  }

  manager(): EntityManager {
    return current.getStore() ?? this.dataSource.manager;
  }
}
