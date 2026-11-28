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
the URLs in `apps/server/.env`.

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
  server/       API and worker (NestJS)
  dashboard/    dashboard for site owners (React)
  embed/        the search script for websites (Preact)
  demo/cars/    demo website
packages/
  contracts/    types shared by server, dashboard and embed
  config/       shared ESLint, TypeScript and Prettier config
```

## License

Not decided yet.
