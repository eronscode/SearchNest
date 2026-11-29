# SearchNest

Site search with filters and insights, for any website.

SearchNest is an open-source search platform for website owners. Import your data, set up a
search page in the dashboard, and add one script to your site. Visitors get fast search with
filters. You see what they search for, and which searches return nothing.

It is for shops, marketplaces and catalog sites that want good search without building it.
Search engines like Meilisearch or Typesense still leave you to build the import, the search
page, the filters and the analytics. SearchNest is the finished product around the engine.

> SearchNest is in early development. The features below are being built one at a time.

## Features

- **Import from a file or the API.** Upload a CSV or JSON file in the dashboard, or send
  records from your own backend with a secret key. Adds, updates and deletes are applied in
  the order they were sent.
- **Field detection.** SearchNest suggests the ID field and each field's type (text,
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

Prerequisites: Node.js 24, pnpm 12 and Docker. Create the env files once:

```bash
pnpm install
pnpm env:init
```

`pnpm env:init` copies `apps/server/.env.example` and `apps/dashboard/.env.example` to `.env`
files (keeping any that exist) and generates a `JWT_SECRET`. Those two files hold every setting,
including the ports Docker uses. If ports 5432, 6379 or 9200 are taken on your machine, change
`POSTGRES_PORT`, `REDIS_PORT` or `OPENSEARCH_PORT` in `apps/server/.env` and the URLs below them.

### Run for development

The apps run on your machine with hot reload; only the services run in Docker. Start the
services and run the migrations:

```bash
pnpm services:up
pnpm db:migrate
```

Then start each app in its own terminal:

```bash
pnpm dev:api
```

```bash
pnpm dev:dashboard
```

The API runs on http://localhost:3000 and the dashboard on http://localhost:5173 (`API_PORT`
and `DASHBOARD_PORT`). Its sign-up, sign-in, email verification and onboarding screens work
today. After sign-in, `/` opens the Workspace's Indexes page at `/workspaces/<id>/indexes`; that
page is a placeholder until the dashboard's Indexes screens are built (the API for them works; see
API). Account (change your name), Settings (rename the
Workspace, for Owners and Admins; see its Members) and Forgot password work; inviting Members and changing email or
password from Account come later. `/` opens the last Workspace used in this browser. `pnpm dev:worker` starts the worker, which sends
the emails and processes imports (see Emails and Imports). `pnpm dev` starts everything in one terminal instead.

### Run everything in Docker

```bash
pnpm docker:up
```

This builds and starts the API, the worker, the migrations and the dashboard with the services,
on the same ports as above. `pnpm docker:down` stops it. The Docker setup is for local use
only; `docker/compose.local.yml` is not a deployment file. `docker/` holds the local container
setup (the compose file and service config); each app's `Dockerfile` stays in the app.

Both Docker commands go through `scripts/compose.sh`, which writes a root `.env` from the two
app files (Docker Compose only reads settings from the root) and runs `docker compose -f
docker/compose.local.yml --project-directory .`. Don't edit the root `.env`; it is rewritten every time.

Behind a load balancer, set `TRUST_PROXY` to the number of proxies in front of the API so rate
limits use the client's IP.

### Emails

Emails go through an SQS queue and are sent by the worker. Locally, `pnpm services:up` also starts
[ElasticMQ](https://github.com/softwaremill/elasticmq), an SQS-compatible queue, with the email
queue and its dead-letter queue already created (`docker/elasticmq.conf`); `apps/server/.env.example`
points at it, so no AWS account is needed. Run the worker in its own terminal:

```bash
pnpm dev:worker
```

Locally, `EMAIL_PROVIDER=smtp` sends every email to [Mailpit](https://mailpit.axllent.org), which
also runs with `pnpm services:up`. Nothing is delivered: open http://localhost:8025 to see each
email as a Member would, with working links. `EMAIL_PROVIDER=log` prints emails in the worker
terminal instead.

In production, `SQS_EMAILS_QUEUE_URL` is a real Amazon SQS standard queue with a dead-letter
queue (5 receives), `AWS_ENDPOINT_URL_SQS` is left out, and the credentials come from the
environment. `EMAIL_PROVIDER` picks how the worker sends:

| `EMAIL_PROVIDER` | Sends with                                                        |
| ---------------- | ----------------------------------------------------------------- |
| `log`            | nothing: the worker prints each email and its links (development) |
| `smtp`           | any SMTP server in `SMTP_URL` (Mailpit locally)                   |
| `ses`            | Amazon SES (needs a verified sending domain)                      |
| `resend`         | Resend (needs `RESEND_API_KEY`)                                   |

### Imports

Every write to an Index goes through one SQS FIFO queue (`SQS_WRITES_QUEUE_URL`), one message
group per Index, so imports into the same Index run in order. A file import works like this:

1. The dashboard asks for an upload URL and the browser uploads the CSV or JSON file straight to
   S3 (up to `MAX_UPLOAD_BYTES`, 200 MB by default).
2. Starting the import saves the Import and an outbox message in one transaction. The worker
   sends unsent outbox messages to the writes queue every second.
3. The worker reads the file in batches of 1,000 records, converts values to the Field types,
   writes the records to OpenSearch and records the progress. Rows it can't convert become
   Rejected records: the first 1,000 are kept for the dashboard, and all of them go into a
   rejected-rows file in S3 (the original columns plus `_row` and `_reason`). Once S3 has deleted
   that file, its download answers 410.

The worker hides each message for 5 minutes and extends that every minute while the import
runs; if it can't, it stops, so two workers never run the same import. An import that fails for
any reason other than its file (OpenSearch or S3 unavailable, a deploy) starts again from the
first row, up to 5 tries, and is marked failed after the last one. Records written by an earlier
try count as updated, not new. The writes queue must allow 5 receives before its dead-letter
queue. On shutdown the worker stops the running import and makes its message visible again.

### File storage

Files go to S3 (`S3_UPLOADS_BUCKET`). Locally, `pnpm services:up` runs
[RustFS](https://github.com/rustfs/rustfs), an S3-compatible store (API on port `S3_PORT`,
console on `S3_CONSOLE_PORT`), and a one-off `s3-setup` container that creates the bucket with
CORS for the dashboard and three lifecycle rules: files under `uploads/` are deleted after
`UPLOAD_RETENTION_DAYS` (7), files under `rejected/` after `REJECTED_FILE_RETENTION_DAYS` (30),
and unfinished multipart uploads after a day. ElasticMQ also creates the writes queue
(`SQS_WRITES_QUEUE_URL`, FIFO) and its dead-letter queue. In production, set the same lifecycle
rules on the S3 bucket; the app never deletes files itself.

## API

All endpoints are under `/v1`. Requests and responses are typed in `packages/contracts`.

| Endpoint                            | Description                                         |
| ----------------------------------- | --------------------------------------------------- |
| `POST /v1/auth/sign-up`             | Create an account and send a verification email     |
| `POST /v1/auth/verify-email`        | Verify the email with the token from the link       |
| `POST /v1/auth/verification-email`  | Send a new verification link                        |
| `POST /v1/auth/password-reset`      | Send a password reset link (if the account exists)  |
| `POST /v1/auth/reset-password`      | Set a new password with the token from that link    |
| `POST /v1/auth/log-in`              | Get an access token; sets the refresh token cookie  |
| `POST /v1/auth/refresh`             | Get a new access token; rotates the refresh token   |
| `POST /v1/auth/log-out`             | End the session                                     |
| `GET /v1/me`                        | The signed-in Member and their Workspaces           |
| `PATCH /v1/me`                      | Update the Member's name                            |
| `POST /v1/workspaces`               | Create the Member's Workspace                       |
| `GET /v1/workspaces/:workspaceId`   | The Workspace, with your role and permissions in it |
| `PATCH /v1/workspaces/:workspaceId` | Rename the Workspace (needs `workspace:update`)     |

Index and import endpoints, all under `/v1/workspaces/:workspaceId`:

| Endpoint                                                   | Description                                             |
| ---------------------------------------------------------- | ------------------------------------------------------- |
| `POST /indexes`, `GET /indexes`                            | Create an Index (setting up), list them                 |
| `GET /indexes/:indexId`, `PATCH /indexes/:indexId`         | The Index with its Fields and record count; rename      |
| `PUT /indexes/:indexId/fields`                             | Confirm the Fields and the ID field; the Index is ready |
| `POST /indexes/:indexId/uploads`                           | Get a URL to upload a CSV or JSON file to               |
| `POST /indexes/:indexId/imports`                           | Import an uploaded file (202, queued)                   |
| `GET /indexes/:indexId/imports`, `GET …/imports/:importId` | Imports of the Index; one Import with its progress      |
| `GET …/imports/:importId/rejected-records?page=`           | The first 1,000 Rejected records, 50 per page           |
| `GET …/imports/:importId/rejected-file`                    | A download link for every rejected row                  |
| `GET /imports/latest`                                      | The latest Import of every Index                        |

Signing in with the right password but an unverified email answers 403 `email_not_verified`
and sends a new verification link. Resetting a password signs out every session and sends a
"your password was changed" email; reset links work for 1 hour.

Passwords need 10 to 128 characters. There are no rules about mixing letters, numbers and
symbols.

Other endpoints need an `Authorization: Bearer <access token>` header. Workspace endpoints also
check the Member's role in that Workspace. Roles and permissions are defined in
`packages/authorization`: Owner, Admin, Editor and Viewer. Access tokens last 15
minutes; the refresh token is an httpOnly cookie that lasts 30 days.

## Development

| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `pnpm env:init`      | Create the app `.env` files              |
| `pnpm dev`           | Start all apps in watch mode             |
| `pnpm build`         | Build all apps and packages              |
| `pnpm test`          | Run all tests (needs `pnpm services:up`) |
| `pnpm lint`          | Lint all packages                        |
| `pnpm typecheck`     | Type-check all packages                  |
| `pnpm check:modules` | Check the server's module rules          |
| `pnpm format`        | Format all files                         |
| `pnpm services:down` | Stop the Docker services                 |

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
  fields/       Field types, field detection and value conversion, shared by server and dashboard
  config/       shared ESLint, TypeScript and Prettier config
```

## License

Not decided yet.
