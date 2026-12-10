# Development

How to run SearchNest on your machine and work on it.

## Setup

You need Node.js 24, pnpm 12 and Docker. Create the env files once:

```bash
pnpm install
pnpm env:init
```

`pnpm env:init` copies `apps/server/.env.example` and `apps/dashboard/.env.example` to `.env`
files (keeping any that exist) and generates a `JWT_SECRET`. Those two files hold every setting,
including the ports Docker uses. If ports 5432, 6379 or 9200 are taken on your machine, change
`POSTGRES_PORT`, `REDIS_PORT` or `OPENSEARCH_PORT` in `apps/server/.env` and the URLs below them.

## Run the apps on your machine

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
pnpm dev:worker
```

```bash
pnpm dev:dashboard
```

The API runs on http://localhost:3000 and the dashboard on http://localhost:5173 (`API_PORT`
and `DASHBOARD_PORT`). The worker processes imports and sends emails. `pnpm dev` starts the
API, the dashboard, the embed build and the demo site in one terminal; the worker still needs
its own.

### Sample data

Bob's Cars stock for trying imports is generated, not committed. This writes the files to
`apps/demo/cars/data/`, which git ignores (always the same data):

```bash
pnpm --filter @searchnest/demo-cars data
```

The files:

| File                            | What it tests                                                                                                                                                                                                    |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cars.json`, `cars.csv`         | 200 cars; 3 bad values on purpose (a price, a date, a yes/no) become Rejected records. The CSV has no `features` list.                                                                                           |
| `cars-update.json`              | Import after `cars.json`: 2 price changes, 3 new cars and a new field, `farbe`.                                                                                                                                  |
| `cars-new-fields.json`          | 20 cars with 3 fields a `cars.json` Index doesn't have: `doors`, `warranty_until`, `dealer`.                                                                                                                     |
| `cars-missing-values.json`      | Import after `cars.json`: 50 cars with missing or empty values, 3 without a primary key and one key used twice. As a first file it offers no primary key, because no field is filled and different in every row. |
| `cars-wrong-types.json`, `.csv` | 50 cars with 13 values of the wrong type: prices like `€12,500`, dates like `March 2020`, links that aren't links.                                                                                               |
| `cars-no-id.json`               | 20 cars with `sku` in place of `id`, so an Index whose primary key is `id` can't import it.                                                                                                                      |
| `broken/`                       | Files that can't be imported: not a JSON array, invalid JSON, a CSV with a column twice, an empty file, a header with no rows, a `.txt` file.                                                                    |

`pnpm --filter @searchnest/demo-cars data:large` also writes 100,000 cars as JSON (about 36 MB)
and CSV (about 18 MB) to `data/large/`. Pass another number for a different size: `node apps/demo/cars/scripts/generate-data.mjs 500000`.

## Run everything in Docker

```bash
pnpm docker:up
```

This builds and starts the API, the worker, the migrations and the dashboard with the services,
on the same ports as above. `pnpm docker:down` stops it. The Docker setup is for local use
only; `docker/compose.local.yml` is not a deployment file. `docker/` holds the local container
setup (the compose file and service config); each app's `Dockerfile` stays in the app.

Both Docker commands go through `scripts/compose.sh`, which writes a root `.env` from the two
app files (Docker Compose only reads settings from the root) and runs `docker compose -f
docker/compose.local.yml --project-directory .`. Don't edit the root `.env`; it is rewritten
every time.

## Emails

Emails go through an SQS queue and are sent by the worker. Locally, `pnpm services:up` also
starts [ElasticMQ](https://github.com/softwaremill/elasticmq), an SQS-compatible queue, with the
email queue and its dead-letter queue already created (`docker/elasticmq.conf`), so no AWS
account is needed.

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

## File storage

Files go to S3 (`S3_UPLOADS_BUCKET`). Locally, `pnpm services:up` runs
[RustFS](https://github.com/rustfs/rustfs), an S3-compatible store (API on port `S3_PORT`,
console on `S3_CONSOLE_PORT`), and a one-off `s3-setup` container that creates the bucket with
CORS for the dashboard and three lifecycle rules: files under `uploads/` are deleted after
`UPLOAD_RETENTION_DAYS` (7), files under `rejected/` after `REJECTED_FILE_RETENTION_DAYS` (30),
and unfinished multipart uploads after a day. ElasticMQ also creates the writes queue
(`SQS_WRITES_QUEUE_URL`, FIFO) and its dead-letter queue. In production, set the same lifecycle
rules on the S3 bucket; the app never deletes files itself.

## Commands

| Command              | Description                              |
| -------------------- | ---------------------------------------- |
| `pnpm env:init`      | Create the app `.env` files              |
| `pnpm dev`           | Start the apps in watch mode             |
| `pnpm build`         | Build all apps and packages              |
| `pnpm test`          | Run all tests (needs `pnpm services:up`) |
| `pnpm lint`          | Lint all packages                        |
| `pnpm typecheck`     | Type-check all packages                  |
| `pnpm check:modules` | Check the server's module rules          |
| `pnpm format`        | Format all files                         |
| `pnpm services:down` | Stop the Docker services                 |

## Database migrations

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
