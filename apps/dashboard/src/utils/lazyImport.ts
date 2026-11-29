import { type ComponentType, type LazyExoticComponent, lazy } from 'react';

export const lazyImport = <
  TModule extends Record<TName, ComponentType>,
  TName extends keyof TModule & string,
>(
  factory: () => Promise<TModule>,
  name: TName,
) =>
  ({
    [name]: lazy(() => factory().then((module) => ({ default: module[name] }))),
  }) as Record<TName, LazyExoticComponent<TModule[TName]>>;
