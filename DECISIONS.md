# Decisions

Why this project is built the way it is, in the owner's own words. Each
`<!-- OWNER: ... -->` block is for you to replace with your answer.


## Money type

Chosen: I store `amount` as `Float` / `DOUBLE PRECISION` everywhere, and the GraphQL money fields are `Float` too (`prisma/schema.prisma`, `apps/wallet-gateway/src/wallet.types.ts`).

<!-- OWNER: which type you store and return amounts as, and why; what the
README output would look like with the other option -->


## Primary keys and seed data

Chosen: I used `SERIAL` ids. Since the seed inserts rows with fixed ids, I added a data migration that moves each sequence past the highest seeded id (`prisma/migrations/20261211220354_align_seed_sequences/migration.sql`).

<!-- OWNER: what happens on the first insert after the seed, and how you
handled it -->


## Balance and available

Chosen: balance only counts `COMPLETED` entries. `available` is balance minus outgoing `HELD` entries, and `FAILED` ones are ignored (`libs/wallet-contracts/src/wallet-calculations.ts`).

<!-- OWNER: which transactions count towards balance and towards available
(statuses, holds, parent_id), with an example from the data -->


## Monthly stats

Chosen: months are UTC calendar months. I only count completed external transactions and skip transfers between the user's own accounts. Amounts are summed as they are stored, with no currency conversion (`apps/wallet-stats-service/src/wallet-stats-read.service.ts`, `libs/wallet-contracts/src/wallet-calculations.ts`).

<!-- OWNER: how months are cut (time zone), what counts as income and
expense (own-account transfers, refunds, chargebacks), and what you do about
accounts in different currencies -->


## Mutations and concurrency

Chosen: all mutations go through one ledger service, and it uses a lock per account (a promise chain) so operations on the same account run one at a time. Both GraphQL replicas send their mutations to that same service (`apps/wallet-ledger-service/src/wallet/account-lock.service.ts`, `docker-compose.yml`).

<!-- OWNER: what stops two concurrent withdrawals or transfers from
overdrawing an account when the app runs in two replicas -->


## Nested data in GraphQL

Chosen: the ledger loads the user, their accounts and transactions in both directions with a single Prisma call. Monthly stats come from a second call to the stats service, which also uses a single Prisma query (`apps/wallet-ledger-service/src/wallet/wallet-read.service.ts`, `apps/wallet-stats-service/src/wallet-stats-read.service.ts`).

<!-- OWNER: how user -> accounts -> transactions / monthlyStats are loaded,
and what queries hit the database for the README query (without
transactions) -->


## Database initialization

Chosen: `prisma migrate deploy` runs before the ledger service starts, and the ledger is the only service that runs it. The gateway replicas wait until the ledger and stats health checks pass (`Dockerfile`, `docker-compose.yml`).

<!-- OWNER: how and where migrations run, what happens when two replicas
start at the same time, and how you would make them run exactly once -->


## Dockerfile

Chosen: a single Node 24 Alpine stage that has the build tools and the Prisma CLI in it. The ledger applies migrations on startup, then serves (`Dockerfile`).

<!-- OWNER: what ends up in the final image and why; its size and start
time -->


## Template conventions

Chosen: I kept the template's setup: Nest microservices with CQRS, strict TypeScript, shared wallet contracts and the existing Jest test layout (`apps/`, `libs/`, `tests/`, `nest-cli.json`).

<!-- OWNER: which conventions from .claude/skills you kept, changed or
removed, and why -->


## What I delegated

Chosen: implementation and validation were handled directly; no code work was delegated.

<!-- OWNER: what you wrote or decided yourself, what you delegated to a
tool, and how you checked the result -->