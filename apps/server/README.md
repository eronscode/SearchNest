# SearchNest server

A NestJS modular monolith, started as two processes: `main.api.ts` (HTTP) and
`main.worker.ts` (queue consumers). `db.ts` runs migrations.

This page explains how the code is organised and how to add to it. `accounts` is the reference
module: when in doubt, look at how it does something.

## Layout

```
src/
  modules/      business modules: accounts, api-keys, indexes, imports, search, search-pages, insights
  platform/     plumbing shared by all modules (config, database, http, email, queues, storage, events…)
  shared/       tiny helpers with no dependencies (AppError, ids)
  modules.ts    the list of modules, the worker-only modules and their databases
test/
  setup/        shared test setup (@test/setup/...)
  fakes/        in-memory queue, email provider and file storage
  unit/, integration/   tests of platform code
```

`platform/` never imports a module, and a module never imports another module's internals.
`pnpm check:modules` enforces both, along with the layer rules below.

## A module

```
modules/accounts/
  index.ts                 the only file other code may import
  events.ts                events the module publishes
  accounts.module.ts       NestJS wiring
  accounts.tokens.ts       injection tokens (Symbol('MEMBER_REPOSITORY'))
  domain/                  pure TypeScript
    entity/                Member, Session… with their behaviour (member.verifyEmail())
    value-object/          EmailAddress, RefreshToken
    policy/                one question each (SessionPolicy.isActive, WorkspacePolicy.canCreate)
    repository/            repository interfaces (MemberRepository)
    error/                 accounts.errors.ts, one AppError class per error
  application/
    command/<action>/      <action>.command.ts + <action>.handler.ts
    query/<action>/        <action>.query.ts + <action>.handler.ts
  infrastructure/
    database/              schema.ts, entity/ (tables), mapper/, repository/ (…RepositoryImpl), migrations/
    security/, email/      injectable classes for one technology each
                           (imports: parsing/, files/, outbox/; indexes: search/)
  api/
    http/                  controller/, cookie/
    jobs/                  queue consumers and loops that run only in the worker
    auth/                  accounts only: implements the platform auth ports
  tests/
    unit/                  *.spec.ts, mirrors the source folders, may import internals
    integration/           *.test.ts, only through index.ts and HTTP
```

Folders a module doesn't need are left out.

### Layer rules

| Layer             | May import                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| `domain/`         | its own `domain/`, `src/shared/` and the pure `@searchnest/fields` package only                     |
| `application/`    | `domain/`, `infrastructure/`, `platform/`; command handlers never import `infrastructure/database/` |
| `infrastructure/` | `domain/`, `platform/`; never `application/` or `api/`                                              |
| `api/`            | `application/`, `platform/`; never `infrastructure/database/`                                       |

Only repositories get an interface, because the domain talks about loading and saving
entities. Other technical classes (`PasswordHasher`, `TokenSecrets`, `AccountEmails`) are
injected directly. SQS, S3 and email providers sit behind interfaces in `platform/` so tests
can use the fakes in `test/fakes/`.

### Import paths

`./` is only for a file in the same folder. Anything else is imported with `@/` (`src/`) or
`@test/` (`test/`), also inside a module, so a path says where the file lives and moving a file
doesn't break the imports inside it. ESLint rejects `../`. Module boundaries and layer rules are
checked by dependency-cruiser on the resolved paths, not by the import style.

```ts
import type { ImportRepository } from '@/modules/imports/domain/repository/import.repository.interface.js';
import { StartImportCommand } from './start-import.command.js';
```

## Adding a feature

Take "rename a Workspace" (`PATCH /v1/workspaces/:workspaceId`) as the example.

1. **Contract.** Add the request schema to `packages/contracts` (`UpdateWorkspaceRequest`).
2. **Domain.** Put the rule on the entity (`workspace.rename(name)`). Pure logic gets a unit
   test in `tests/unit/domain/`.
3. **Command.** `application/command/update-workspace/`: a command class extending
   `Command<TResult>` and a `@CommandHandler`. A handler that loads an entity to change it does
   it inside `transactions.run(...)` and loads with `{ lock: true }`, so two requests can't
   overwrite each other:

   ```ts
   execute(command: UpdateWorkspaceCommand): Promise<void> {
     return this.transactions.run(async () => {
       const workspace = await this.workspaces.findById(command.workspaceId, { lock: true });
       if (!workspace) return;
       workspace.rename(command.name);
       await this.workspaces.save(workspace);
     });
   }
   ```

4. **Query** (for reads). `application/query/<action>/`: the handler reads the database
   directly through TypeORM and returns plain data. No entities, no repositories.
5. **Controller.** Validate the body with `ZodValidationPipe`, declare access with the
   platform decorators and dispatch through the bus. Controllers hold no logic.

   ```ts
   @Patch(':workspaceId')
   @RequirePermission(Permission.WorkspaceUpdate)
   @HttpCode(HttpStatus.NO_CONTENT)
   async update(
     @CurrentWorkspace() workspace: WorkspaceContext,
     @Body(new ZodValidationPipe(UpdateWorkspaceRequest)) body: UpdateWorkspaceRequest,
   ): Promise<void> {
     await this.commandBus.execute(new UpdateWorkspaceCommand(workspace.workspaceId, body.name));
   }
   ```

6. **Register** the handler in the module's `providers`.
7. **Integration test** in `tests/integration/`, through HTTP, against real Postgres and Redis.
8. **README.** Add the endpoint to the API table in the root README.

### Errors

Throw an `AppError` subclass from the module's `domain/error/<module>.errors.ts`:

```ts
export class WorkspaceLimitReachedError extends AppError {
  readonly kind = 'conflict';
  readonly code = 'workspace_limit_reached';
  constructor() {
    super('You can create one workspace');
  }
}
```

The global filter turns `kind` into the HTTP status and answers with RFC 9457 problem details
(`application/problem+json`, with `code` and `errorId`). Modules never write filters or catch
errors to build responses.

### Auth

Every route needs an access token unless it is marked `@Public()`. Workspace routes carry
`:workspaceId` and declare `@RequireWorkspaceMember()` or `@RequirePermission(...)`; the guard
answers 404 to non-members and 403 for a missing permission, then `@CurrentWorkspace()` gives the
Workspace, role and permissions. `@CurrentMember()` gives the signed-in Member. All of this is
in `platform/http/auth`; no module imports `accounts` for auth.

### Database

Each module owns one Postgres schema (`schema.ts`) with its own migrations and history table.
Change the table classes in `infrastructure/database/entity/`, then run
`pnpm db:migration:generate <module> <name>`. No module reads another module's tables, and
there are no foreign keys between schemas.

## Talking to other modules

| Need                           | How                                                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| An answer now                  | Dispatch a query or command class the other module exports from its `index.ts`. It returns plain data, never entities. |
| Data on a hot path             | Keep a local copy (table or Redis), updated by the other module's events.                                              |
| Tell others something happened | Publish an event typed in your `events.ts` through `EventBus`.                                                         |

Events are published after the transaction commits: `EventBus.publish` throws when called
inside `transactions.run(...)`. A failing handler is logged and never fails the publisher.
Never ask a question through an event or a queue, and if two modules need each other, one side
uses an event. Events whose loss would lose customer data (imports) go through an outbox table
instead.

For example, `imports` asks `indexes` for an Index with `GetIndexQuery` and hands it record
batches with `WriteRecordsCommand`; `indexes` never calls `imports`. The writes queue consumer
and the outbox relay live in `imports/api/jobs/` and are registered by `ImportsJobsModule`,
which only the worker loads (`workerModules` in `modules.ts`). Jobs stop in
`beforeApplicationShutdown`, which Nest runs before any module closes its database, Redis or
OpenSearch connection, and pass an `AbortSignal` to the work they run so it can stop between
batches.

## Configuration

Environment variables are validated at startup in `platform/config/config.ts`; see
`apps/server/.env.example`. Behind a load balancer, set `TRUST_PROXY` to the number
of proxies in front of the API, so rate limits and sessions see the client's IP instead of the
proxy's.
