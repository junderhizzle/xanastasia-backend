# xanastasia-api — CLAUDE.md

## Stack
Fastify 5 · Drizzle ORM · PostgreSQL · Cloudflare R2 · Zod · TypeScript (strict, ESM)  
Package manager: pnpm · Runtime: tsx (dev), tsup ESM bundle (prod)

## Architecture

**Routes** are Fastify plugins (`FastifyPluginAsync`), registered in `src/index.ts` with prefixes:
- `/game/*` — game client facing (auth, saves, read-only data)
- `/admin/*` — admin panel (CRUD, asset upload)

Auth is session-based (`@fastify/session`, 7-day). Two contexts: `accountId` (player), `adminId` (admin). Guards are `requirePlayerAuth` / `requireAdminAuth` applied via `preHandler` hook at the plugin level.

**DB** — Drizzle query builder via `db` exported from `src/db/index.ts`. All game entities (enemies, abilities, items, classes, gems, dungeons, overworldNodes, overworldMaps) share a common schema: `id, name, data JSONB, active, createdAt, updatedAt`. Business logic lives in `data`.

**Assets** — uploaded to R2 with flat UUID keys (no extensions). `getAssetUrl(id)` is the single source of truth for CDN URLs — never construct URLs manually. 10 MB multipart limit set explicitly on plugin registration (default would silently truncate at 1 MB).

**Errors** — always use `apiError(message, code)` from `src/lib/errors.ts`. Response shape: `{ error: string, code: string }`.

**Validation** — Zod with `safeParse` everywhere. Extract `parsed.error.issues[0]?.message` for error text.

## Migrations

Migrations are in `drizzle/`. The journal at `drizzle/meta/_journal.json` is **gitignored** — it exists only locally. When a migration SQL file exists but has no matching journal entry, it will never be applied and will cause silent runtime failures. Always verify journal entries match SQL files after pulling or after `db:generate`.

## Shared type contracts

These files must be kept in sync with the game client repo (`xanastasia`):

| API file | Client file |
|---|---|
| `src/types/overworld.ts` | `xanastasia/src/types/overworld.ts` |
| `src/types/dungeon.ts` | `xanastasia/src/types/dungeon.ts` |
| `src/types/wheel-effect.ts` | `xanastasia/src/types/wheel-effect.ts` |
| `src/types/save.ts` | `xanastasia/src/constants/StatKeys.ts` |

Any change to these files requires a front-end handoff brief (`/handoff`).

## Asset types

| Type | Display | Store | Used for |
|---|---|---|---|
| `item_icon` | 28×28 | 56×56 | Inventory slot |
| `item_image` | TBD | TBD | Detail panel |
| `class_sprite` | 128×128 | 256×256 | Combat |
| `class_portrait` | 182×404 | 364×808 | Party screen |
| `enemy` | 128×128 | 256×256 | Combat |
| `dungeon` | 32×32 | 64×64 | Overworld node |
| `town` | 64×64 | 128×128 | Overworld node |
| `background` | 1280×720 | 2560×1440 | Overworld map |

## Source control

This project uses two separate git repositories
| Repo | Purpose |
|------|---------|
| `xanastasia` | Phaser game client |
| `xanastasia-api` (this repo) | Node backend (Express/Fastify + PostgreSQL) |

Always:
- check git status before major changes
- avoid modifying unrelated files
- preserve architectural consistency
- suggest commits after stable milestones

## Don't
- Construct R2/CDN URLs manually — use `getAssetUrl(id)`
- Register `@fastify/multipart` without explicit `fileSize` limit
- Add new asset types without updating: schema, `assetDimensions.ts`, route `ALLOWED_TYPES`, admin HTML chips
- Modify shared type files without running `/handoff`
- Store snake_case keys inside `data` JSONB — the frontend casts `row.data` directly with no key transformation; snake_case fields will be silently `undefined` in-game
