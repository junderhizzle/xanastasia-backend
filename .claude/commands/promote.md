Commit staged/unstaged work on the current branch and merge it to master.

This repo has two failure modes not present in the front-end: schema changes committed without generating migrations (causes silent `db:migrate` skips), and type contract drift. Run all checks before touching git.

---

## Step 1 — Review working state

Run in parallel:
- `git status`
- `git diff HEAD -- src/ drizzle/ package.json`
- `git log --oneline -5`

Note the current branch name from `git status`. You will need it in step 5.

---

## Step 2 — Schema change check

Run:
```
git diff HEAD --name-only -- src/db/schema/
git status --porcelain -- src/db/schema/
```

If any schema files are modified or untracked:

1. Run `pnpm db:generate` — this creates the migration SQL file, snapshot, and journal entry together. Do not skip this even if you think the migration already exists; generating twice is safe.
2. Confirm the output shows a new migration file (e.g. `drizzle/XXXX_*.sql`).
3. Note that these new files must be staged in step 4 alongside the schema change.

If no schema files changed: skip to step 3.

---

## Step 3 — Type contract check

Run:
```
git diff HEAD --name-only -- src/types/overworld.ts src/types/dungeon.ts src/types/wheel-effect.ts src/types/save.ts
```

If any of those files appear in the output:

Ask the user: **"Contract type files changed. Have you run /handoff for this session? (yes / no)"**

- If **no**: stop here. Tell the user to run `/handoff` first, then re-run `/promote`.
- If **yes**: continue.

If none of those files changed: skip the question and continue.

---

## Step 4 — TypeScript check

Run:
```
pnpm tsc --noEmit 2>&1
```

If there are type errors: show them and stop. Do not commit with type errors.

If clean: continue.

---

## Step 5 — Draft commit message

From the diff collected in step 1, draft a Conventional Commits message:
- One subject line: `type: short description` (types: feat / fix / refactor / chore / docs / test)
- Optional body: 1–3 bullet points if the change spans multiple concerns
- Always end with: `Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>`

Present the proposed message and ask: **"Commit and merge to master with this message? (yes / edit / cancel)"**

- If **edit**: show the message in a code block, wait for the corrected version, then continue.
- If **cancel**: stop. Confirm cancelled.

---

## Step 6 — Stage and commit

Stage in this order:
1. All modified tracked files: `git add -u`
2. New migration files if schema changed: `git add drizzle/`
3. Any other explicitly new files the user has created (ask if uncertain — do not blindly add untracked files outside `drizzle/`)

Commit with the agreed message.

---

## Step 7 — Merge to master (if on a branch)

Check the current branch from step 1.

If on `master` already: skip this step. Report the commit hash and `git log --oneline -3`.

If on a feature branch:
```
git checkout master
git merge --no-ff <branch> -m "Merge branch '<branch>' into master"
git checkout <branch>
```

Report: branch name, commit hash, and `git log --oneline -3`.

---

## Rules

- Do not `git add` untracked files outside `drizzle/` unless the user has explicitly asked
- Do not force-push
- Do not amend existing commits
- Do not skip the TypeScript check — a passing `tsc` is the minimum bar for this repo
- Do not skip `db:generate` when schema files changed — manually written migration files without snapshots are the cause of a past production incident on this project
