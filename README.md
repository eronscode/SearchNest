<h1 align="center">SearchNest</h1>

<p align="center">
  <strong>Open-source site search with filters and insights, for any website.</strong>
</p>

<p align="center">
  Import your data, set up a Search page in the dashboard, and add one script to your site.
</p>

<p align="center">
  <img alt="Still in development" src="https://img.shields.io/badge/status-still%20in%20development-f59e0b?style=for-the-badge" />
</p>

![The SearchNest landing page design](./docs/images/landing.png)

<p align="center"><sub>The landing page design. The Search page editor in it is planned; the dashboard screenshots below show what works today.</sub></p>

> [!NOTE]
> SearchNest is still in development. Importing data works today; the Search page, the
> script for your site and Insights are being built next.

## Why SearchNest

Shops, marketplaces and catalog sites need good search, but engines like Meilisearch or
Typesense leave you to build the import, the Search page, the filters and the analytics
yourself. SearchNest is the finished product around the engine: it runs on OpenSearch and you
manage everything from the dashboard.

## Features

| Feature               | What it does                                                                                                                                    | Status  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| File imports          | Upload a CSV or JSON file of up to 200 MB. Imports into one Index run in order.                                                                 | Ready   |
| Field detection       | Suggests each field's type and lists the fields that can be the primary key, from the whole file, in your browser, before anything is uploaded. | Ready   |
| Import results        | Progress, accepted and rejected counts, every Rejected record with its reason, and a download of the rejected rows.                             | Ready   |
| Managing data         | Replace all records (the old ones stay until the new Import finishes), delete all records, start over, or delete an Index.                      | Ready   |
| Browsing records      | The Data tab lists what's in an Index, 100 at a time, with a search box and every field of a record one click away.                             | Ready   |
| Accounts              | Sign-up with email verification, password reset and a Workspace.                                                                                | Ready   |
| Team members          | Invite Members to a Workspace with the Owner, Admin, Editor or Viewer role.                                                                     | Planned |
| API imports           | Send records from your own backend with a Secret key.                                                                                           | Planned |
| Search page builder   | Pick a Template, fill its Slots with your fields, choose filters and style, with a live preview.                                                | Planned |
| One script to install | Paste a snippet on your site for the search box, filters and results, limited to your Allowed domains.                                          | Planned |
| Insights              | What Visitors search for, and which searches return nothing.                                                                                    | Planned |

![Checking the fields of a file before importing it](./docs/images/check-fields.png)

<table>
  <tr>
    <td><img alt="The Indexes list" src="./docs/images/indexes.png" /></td>
    <td><img alt="The records of an Index, with search" src="./docs/images/records.png" /></td>
  </tr>
  <tr>
    <td><img alt="The Imports of an Index" src="./docs/images/imports.png" /></td>
    <td><img alt="An Import with its Rejected records" src="./docs/images/import-detail.png" /></td>
  </tr>
</table>

## Quick start

You need Node.js 24, pnpm 12 and Docker.

```bash
pnpm install
pnpm env:init
pnpm services:up
pnpm db:migrate
pnpm dev
```

Then start the worker in a second terminal. It runs imports and sends emails:

```bash
pnpm dev:worker
```

`pnpm services:up` starts Postgres, Redis, OpenSearch, an SQS-compatible queue, an
S3-compatible store and a mail catcher in Docker. `pnpm dev` starts the API, the dashboard,
the embed build and the demo site.

| App                 | URL                      |
| ------------------- | ------------------------ |
| Dashboard           | http://localhost:5173    |
| API                 | http://localhost:3000/v1 |
| Emails sent locally | http://localhost:8025    |

To try an import, generate the sample files with `pnpm --filter @searchnest/demo-cars data`, then
create an Index and upload `apps/demo/cars/data/cars.json`, 200 cars with a few bad values on
purpose.

See [docs/development.md](./docs/development.md) for running the apps one by one, Docker,
emails, file storage and database migrations.

## Monorepo overview

A pnpm and Turborepo monorepo.

| Path                     | Purpose                                           |
| ------------------------ | ------------------------------------------------- |
| `apps/server`            | NestJS API and worker, a modular monolith         |
| `apps/dashboard`         | React dashboard for site owners                   |
| `apps/embed`             | The search script for websites (Preact)           |
| `apps/demo/cars`         | Bob's Cars, a demo website with sample data       |
| `packages/contracts`     | Request and response types shared by the apps     |
| `packages/fields`        | Field types, field detection and value conversion |
| `packages/authorization` | Permissions and built-in roles                    |
| `packages/config`        | Shared ESLint, TypeScript and Prettier config     |

## License

Not decided yet.
