# Skills System Implementation Status

## Overview

The skills system makes skill application deterministic using `git merge-file` + `git rerere`, replacing the old non-deterministic approach where Claude Code interpreted markdown and applied changes differently for each user. Skills are self-contained packages carrying full modified files, applied via three-way merge against a shared base.

## What's Been Built

### Phase 0: Foundation Validation (Complete)

Validated that `git merge-file` + `git rerere` work together via a 33-test harness. Key discovery: rerere requires unmerged index entries (stages 1/2/3) that `git merge-file` doesn't create. An adapter bridges this by creating blob objects and index entries after merge-file produces a conflict.

Validated properties:
- rerere strips marker labels and hashes only the conflict body
- Resolutions are portable between repos
- Same conflict always produces the same rerere hash
- Adjacent line changes (< ~3 lines apart) are treated as one hunk

### Phase 1: Skills Engine (Complete — on branch `feat/skills-engine-v0.1`)

10 modules in `src/skills-engine/`:

| Module | Purpose |
|--------|---------|
| `types.ts` | Type definitions: `SkillManifest`, `SkillState`, `ApplyResult`, etc. |
| `state.ts` | Read/write `.nanoclaw/state.yaml`, record skill applications, compute file hashes for drift detection |
| `backup.ts` | Copy files before operations, restore on failure, delete on success |
| `merge.ts` | Wrapper around `git merge-file` + rerere adapter (create blobs, unmerged index entries, MERGE_HEAD/MERGE_MSG) |
| `manifest.ts` | Parse `manifest.yaml`, validate fields, check deps/conflicts against state |
| `structured.ts` | Merge npm dependencies into `package.json`, append env vars to `.env.example`, run `npm install` |
| `init.ts` | Create `.nanoclaw/base/` from current source, create initial `state.yaml`, enable rerere |
| `apply.ts` | The apply flow: pre-flight, backup, copy adds, merge modifies, structured ops, update state, run tests, cleanup |
| `migrate.ts` | `initSkillsSystem()` for fresh start, `migrateExisting()` for snapshot migration |
| `index.ts` | Public API exports |

Supporting files:
- `scripts/apply-skill.ts` — CLI entry point for applying skills
- `vitest.skills.config.ts` — Test config for skill package tests

### Telegram Skill Package (Complete — proof of concept)

First skill converted to the new format, located at `.claude/skills/add-telegram/`:

```
.claude/skills/add-telegram/
  SKILL.md                              # 5-phase orchestrator (pre-flight, apply, setup, registration, verify)
  manifest.yaml                         # Metadata, deps, structured ops (grammy, env vars)
  add/
    src/channels/
      telegram.ts                       # TelegramChannel class (Grammy, Channel interface)
      telegram.test.ts                  # 50 unit tests
  modify/
    src/
      index.ts                          # Full file: clean core + multi-channel support
      index.ts.intent.md                # Structured intent (What, Key sections, Invariants, Must-keep)
      config.ts                         # Full file: clean core + Telegram config exports
      config.ts.intent.md               # Structured intent
      routing.test.ts                   # Updated routing tests
  tests/
    telegram.test.ts                    # Package integration test
```

### End-to-End Validation (Complete)

The telegram skill was applied to a live instance and tested:
1. `initSkillsSystem()` created `.nanoclaw/base/` and `state.yaml`
2. `applySkill('.claude/skills/add-telegram')` ran successfully — clean merges, files copied, state recorded
3. All 193 tests pass, build clean
4. Telegram bot connected and responding to messages

Issues found and fixed during live testing:
- Grammy mock in tests needed `vi.hoisted()` pattern for class constructors
- Entity `length` off-by-one for `@andy_ai_bot` (12 chars, not 13)
- `readEnvFile()` in `config.ts` must explicitly request Telegram keys (NanoClaw doesn't load `.env` into `process.env`)
- `data/env/` directory needs `mkdir -p` before env sync

All fixes applied to both the skill package source and the intent docs.

### Architecture & Design Docs (Complete)

- `docs/nanoclaw-architecture-final.md` — Full architecture: three-level resolution, shared base, skill packages, apply flow, state tracking, core updates, uninstall, rebase, replay, shared resolution cache
- `docs/nanoclaw-implementation-guide-final.md` — Implementation guide: user maintenance model, migration paths, phased implementation plan, UX design

## What's NOT on the Branch

The branch (`feat/skills-engine-v0.1`) contains only the skills engine, skill package, and docs. It does **not** contain any source changes from applying the skill. The principle: skills modify code in user installations, not in the main repo. The main codebase stays clean.

## What's Next (Phase 2)

Phase 2 focuses on robustness:
- Shared resolution cache infrastructure (`.nanoclaw/resolutions/`)
- Extended structured operations (docker-compose, port collision detection)
- Custom modification tracking (customize start/commit flow, patch generation)
- File operations handler (renames, deletes, moves)
- Core update flow

## What Can Wait (Phase 3+)

- Uninstall (replay without the skill)
- Rebase (flatten accumulated layers)
- CI test matrix (auto-generated from manifest overlap)
- Community resolution submissions

## Key Design Decisions

1. **Skills live in `.claude/skills/`** — integrates with Claude Code's built-in skill system. Running `/add-telegram` triggers `SKILL.md` which orchestrates both code application and interactive setup.

2. **Skills engine lives in `src/skills-engine/`** — same TypeScript compilation, shares types, single `npm run build`. It's infrastructure that operates on source files but is never targeted by skills.

3. **Full modified files, not patches** — `git merge-file` requires three full files. Auditable via diff, deterministic, works even if the user has moved code around.

4. **`.nanoclaw/` is gitignored** — it's local per-installation state (like `node_modules/`). Each user's `.nanoclaw/base/` and `state.yaml` reflect their specific installation.

5. **`readEnvFile()` pattern** — NanoClaw deliberately does NOT load `.env` into `process.env`. All `.env` values must be explicitly requested. Skills that add config exports must add their keys to the `readEnvFile()` call and use the `envConfig` fallback.
