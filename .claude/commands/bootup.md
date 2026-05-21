# Backend Session Bootup

Run these checks at the start of every backend development session. Report findings concisely, then wait for instructions.

---

## 1. Git state

```
git status
git log origin/master..HEAD --oneline   # unpushed commits
git worktree list                        # note if session is inside a worktree
```

If inside a worktree (path contains `.claude/worktrees/`), note which files have been modified in the worktree but not yet copied to the main project (`git diff --name-only` from the worktree).

---

## 2. Migration state

Verify the journal is consistent with the SQL files on disk:

- List SQL files: `drizzle/*.sql` — extract the numeric prefix from each filename (e.g. `0005_flat_asset_keys.sql` → idx 5)
- Read `drizzle/meta/_journal.json` — extract the `idx` values from the `entries` array
- **Flag any SQL file whose index has no matching journal entry** — this means the migration exists on disk but has never been applied, which will cause silent data shape mismatches at runtime

This was a real incident on this project: `0005_flat_asset_keys.sql` existed but its journal entry was missing, causing 500 errors on asset upload.

---

## 3. Type sync check

These files are shared contracts between this repo and the game client (`xanastasia`). Diff each pair and flag any lines present in one but absent in the other:

```
src/types/overworld.ts     ↔  C:\Users\junde\GameDev\xanastasia\src\types\overworld.ts
src/types/dungeon.ts       ↔  C:\Users\junde\GameDev\xanastasia\src\types\dungeon.ts
src/types/wheel-effect.ts  ↔  C:\Users\junde\GameDev\xanastasia\src\types\wheel-effect.ts
src/types/save.ts          ↔  C:\Users\junde\GameDev\xanastasia\src\constants\StatKeys.ts
```

If the client path doesn't exist, note it but don't treat it as a blocking issue.

---

## 4. Report

Output a short status block:

```
GIT: <clean | X uncommitted files | X unpushed commits>
WORKTREE: <none | branch name, X files pending copy to main>
MIGRATIONS: <in sync | ⚠ missing journal entries: [list]>
TYPE SYNC: <in sync | ⚠ drift in: [file list]>
```

Then wait for instructions. Do not start any implementation work until the user gives a task.
