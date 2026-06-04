# Front-End Handoff Brief

Generate a structured change brief for the xanastasia game client team based on recent commits.

## Steps

**1. Determine scope.**
If the user supplied a commit range or feature name as an argument, use that. Otherwise default to commits on the current branch not yet on `master~1` — i.e., `git log master~1..HEAD --oneline`. Proceed without asking for confirmation.

**2. Diff the public contract files.**
Run `git diff <range>` scoped to the files that matter to the front-end team:

```
src/types/           ← primary signal; these have "keep in sync" comments
src/routes/game/     ← public API surface (game client calls these)
src/db/schema/       ← only relevant if a column/table shape changed
```

Admin routes (`src/routes/admin/`) and the HTML admin UI are irrelevant — exclude them.

**3. Identify what changed and classify it.**

For each changed file, extract:
- New fields (name, exact TypeScript type, nullable or not, default value if any)
- Fields removed or renamed (breaking)
- Type changes to existing fields (potentially breaking)
- New endpoint parameters or response shape changes
- New asset types (name, display size, store size, purpose)

**4. Check for migration implications.**
Look at `drizzle/` for new `.sql` files. Note whether changes are additive (non-breaking) or destructive (needs deployment coordination note).

**5. Write the output in two clearly demarcated sections.**

---

## Output format

### ── FOR CLAUDE ──────────────────────────────────────────

A compact, machine-readable summary intended to be pasted into a follow-up Claude session. Use this exact structure:

```
COMMITS: <hash> <message> [, ...]
CONTRACT FILES CHANGED: <file paths>
BREAKING: yes | no

CHANGES:
- <TypeName>.<fieldName>: <exact TS type> — added | removed | changed from X to Y
- AssetType: <name> — display <W>×<H>, store <W>×<H>
- Route <METHOD> <path>: <what changed in request or response shape>
[one line per change, precise, no prose]

MIGRATION: none | additive (<what>) | destructive (<what>)
SYNC REQUIRED: <file in this repo> ↔ <file in xanastasia client repo> [one per line, only if changed]
```

### ── FOR YOU ─────────────────────────────────────────────

A human-readable brief using this format:

---

**Xanastasia API — [short feature name]**

---

One section per changed area (only include sections with actual changes). Section titles e.g. "New asset types", "Overworld node schema changes". For each:
- One plain-English sentence on what changed
- New TypeScript fields in a code block with inline comments
- For asset types, a table: Type | Display size | Store size | Used for
- For nullable new fields, note the safe fallback for existing records

End with:
- **No migrations required** — reason, or
- **Migration required** — what changed and whether deployment order matters
- and "Run git add/commit/push after each stable update"

---

## Files with "keep in sync" comments (highest priority)

Changes to these always warrant an entry in both output sections:

```
src/types/overworld.ts     ↔  xanastasia/src/types/overworld.ts
src/types/dungeon.ts       ↔  xanastasia/src/types/dungeon.ts
src/types/wheel-effect.ts  ↔  xanastasia/src/types/wheel-effect.ts
src/types/save.ts          ↔  xanastasia/src/constants/StatKeys.ts
```
