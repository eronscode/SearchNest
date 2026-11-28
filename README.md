# Searchnest

Site search with filters and insights, for any website.

Searchnest is an open-source search platform for website owners. Import your data, set up a
search page in the dashboard, and add one script to your site. Visitors get fast search with
filters. You see what they search for, and which searches return nothing.

It is for shops, marketplaces and catalog sites that want good search without building it.
Search engines like Meilisearch or Typesense still leave you to build the import, the search
page, the filters and the analytics. Searchnest is the finished product around the engine.

> Searchnest is in early development. The features below are being built one at a time.

## Features

- **Import from a file or the API.** Upload a CSV or JSON file in the dashboard, or send
  records from your own backend with a secret key. Adds, updates and deletes are applied in
  the order they were sent.
- **Field detection.** Searchnest suggests the ID field and each field's type (text,
  category, number, yes/no, date, link, image link). You check and confirm them before
  anything is imported.
- **Clear import results.** Each import shows its progress and lists every rejected record
  with the reason. Values are converted when it is safe (`"12500"` becomes `12500`), and new
  fields in your data are never added without your approval.
- **Search page builder.** Pick a template, put your fields into its slots (title, image,
  price, link and so on), choose the filters and the style, and check the result in a live
  preview.
- **One script to install.** Paste a snippet on a page of your site. It shows the search
  box, filters and results, and links each result to your own page. Search keys only work on
  the domains you allow.
- **Insights.** See what visitors search for, and which searches return nothing.

## Getting started

### Run with Docker

Only Docker is needed. This builds and starts the API, the worker, the dashboard and the
services they use:

```bash
docker compose --profile app up --build
```

The API runs on http://localhost:3000 and the dashboard on http://localhost:8080. Set
`API_PORT` or `DASHBOARD_PORT` to use other ports.

### Run for development

Prerequisites: Node.js 24, pnpm 12 and Docker. The apps run on your machine with hot reload;
only the services run in Docker.

```bash
pnpm install
cp .env.example apps/server/.env
pnpm services:up
pnpm db:migrate
pnpm dev
```

`pnpm services:up` starts PostgreSQL, Redis and OpenSearch in Docker. If ports 5432, 6379 or
9200 are already in use, set `POSTGRES_PORT`, `REDIS_PORT` or `OPENSEARCH_PORT`, and update
the URLs in `apps/server/.env`. Start the worker with `pnpm --filter @searchnest/server dev:worker`.

Behind a load balancer, set `TRUST_PROXY` to the number of proxies in front of the API so rate
limits use the client's IP.

### Emails

Emails go through an Amazon SQS queue and are sent by the worker. Create a standard queue and
its dead-letter queue once (AWS CLI):

```bash
aws sqs create-queue --queue-name searchnest-emails-dlq
aws sqs create-queue --queue-name searchnest-emails --attributes '{"RedrivePolicy":"{\"deadLetterTargetArn\":\"<dlq-arn>\",\"maxReceiveCount\":\"5\"}"}'
```

Put the queue URL in `SQS_EMAILS_QUEUE_URL`, and AWS credentials in `AWS_ACCESS_KEY_ID` and
`AWS_SECRET_ACCESS_KEY`. `EMAIL_PROVIDER` picks how the worker sends them:

| `EMAIL_PROVIDER` | Sends with                                                        |
| ---------------- | ----------------------------------------------------------------- |
| `log`            | nothing: the worker prints each email and its links (development) |
| `ses`            | Amazon SES (needs a verified sending domain)                      |
| `resend`         | Resend (needs `RESEND_API_KEY`)                                   |

## API

All endpoints are under `/v1`. Requests and responses are typed in `packages/contracts`.

| Endpoint                            | Description                                         |
| ----------------------------------- | --------------------------------------------------- |
| `POST /v1/auth/sign-up`             | Create an account and send a verification email     |
| `POST /v1/auth/verify-email`        | Verify the email with the token from the link       |
| `POST /v1/auth/verification-email`  | Send a new verification link                        |
| `POST /v1/auth/log-in`              | Get an access token; sets the refresh token cookie  |
| `POST /v1/auth/refresh`             | Get a new access token; rotates the refresh token   |
| `POST /v1/auth/log-out`             | End the session                                     |
| `GET /v1/me`                        | The signed-in Member and their Workspaces           |
| `PATCH /v1/me`                      | Update the Member's name                            |
| `POST /v1/workspaces`               | Create the Member's Workspace                       |
| `GET /v1/workspaces/:workspaceId`   | The Workspace, with your role and permissions in it |
| `PATCH /v1/workspaces/:workspaceId` | Rename the Workspace (needs `workspace:update`)     |

Other endpoints need an `Authorization: Bearer <access token>` header. Workspace endpoints also
check the Member's role in that Workspace. Roles and permissions are defined in
`packages/authorization`: Owner, Admin, Editor and Viewer. Access tokens last 15
minutes; the refresh token is an httpOnly cookie that lasts 30 days.

## Development

| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `pnpm dev`           | Start all apps in watch mode             |
| `pnpm build`         | Build all apps and packages              |
| `pnpm test`          | Run all tests (needs `pnpm services:up`) |
| `pnpm lint`          | Lint all packages                        |
| `pnpm typecheck`     | Type-check all packages                  |
| `pnpm check:modules` | Check the server's module rules          |
| `pnpm format`        | Format all files                         |

### Database migrations

Each server module owns its own PostgreSQL schema and migrations, in
`apps/server/src/modules/<module>/infrastructure/database/migrations`.

| Command                                      | Description                                         |
| -------------------------------------------- | --------------------------------------------------- |
| `pnpm db:migrate`                            | Run all pending migrations                          |
| `pnpm db:revert <module>`                    | Revert the last migration of a module               |
| `pnpm db:migration:create <module> <name>`   | Create an empty migration                           |
| `pnpm db:migration:generate <module> <name>` | Create a migration from the module's entity changes |

For example: `pnpm db:migration:generate accounts create-members`. Run `pnpm db:migrate` before
generating, so the migration only contains new changes.

## Project structure

```
apps/
  server/       API and worker (NestJS); see apps/server/README.md for its modules
  dashboard/    dashboard for site owners (React)
  embed/        the search script for websites (Preact)
  demo/cars/    demo website
packages/
  contracts/    types shared by server, dashboard and embed
  authorization/  permissions and built-in roles, shared by server and dashboard
  config/       shared ESLint, TypeScript and Prettier config
```

## License

Not decided yet.
