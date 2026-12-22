# Code health plan — sito-sound-provider

Date: 2026-12-21

Status: **PR1-PR3 done 2026-12-22** (local, not pushed). PR4 (split `createSoundTemplate.tsx`) deferred. The TODO at `:474` was reworded to a dated note and `no-warning-comments` added to eslint. npm release not done: `onError` reaches consumers only after the next publish. `main`/`types` still point at `./src/index.ts` (works for Vite consumers); left as is, flagged. Also added: a prettier-format commit, because `npm run prettier` failed on `main` and the new CI runs it.

Summary: Small published library (v0.2.0, 6 src files, 0 jscpd clones, 1 TODO, no flag-param functions). Lint and lint-staged are strict, but there is no CI, no Node/engines pin, no agent docs, and many audio `.catch(() => undefined)` calls swallow errors by design. One 1268-line file (`createSoundTemplate.tsx`) holds almost everything.

## Top gaps

1. No CI (`.github/` missing) although it is a published library: nothing runs lint, prettier, test and build on a fresh machine before release.
2. Swallowed audio errors: `createSoundTemplate.tsx:704,745,763,927,941,1052,1058` use `.catch(() => undefined)`; `:1001` calls `cleanup()` and drops the error. Browsers reject `play()` before a user gesture, so ignoring is partly right, but there is no `onError`/dev warning hook, so real decode/network failures are invisible.
3. No agent docs: no `CLAUDE.md`/`AGENTS.md` in the repo (workspace `CLAUDE.md` does not cover it).
4. Setup not pinned: no `.nvmrc`, no `engines`, no `packageManager` in `package.json`; README (Spanish) lists scripts but no requirements. `package-lock.json` exists. `main`/`types` point at `./src/index.ts` while `build` emits `dist/`: confirm publish entry (not verified).
5. One TODO without ticket/date: `createSoundTemplate.tsx:474` "support runtime channel registration/removal without remounting" (git blame 2026-05-06, 229 days old).
6. `createSoundTemplate.tsx` is 1268 lines, hard to review and prone to duplicated `play()+fade` blocks (`:927-941`, `:1052-1058`).

## Checklist

| #   | Check                     | Status  | Evidence                                                                                                                                                                   | Fix                                                                   |
| --- | ------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | TODO/FIXME without ticket | Partial | 1 found: `createSoundTemplate.tsx:474` (2026-05-06, `git blame`)                                                                                                           | Turn into an issue/roadmap item; reference it                         |
| 2   | Wrong abstraction (flags) | OK      | No function with 2+ boolean params; no `true, false` call sites. Options passed as objects (`options.fadeMs`)                                                              | None                                                                  |
| 3   | Duplicated helpers        | OK      | jscpd `--min-lines 10` on `src`: 0 clones; repeated `play().catch` + fade pattern is under 10 lines. This is the shared audio lib                                          | Extract `safePlay(audio)` helper when touching these lines            |
| 4   | Silent fake success       | Partial | 8 `.catch(() => undefined)` (`:704-1058`); `useLocalStorage.ts:37` returns fallback, `:50` ignores write errors (commented); `createSoundTemplate.tsx:122,1168`            | Optional `onError(error, context)` prop; `console.warn` in dev        |
| 5   | Lint guard                | Partial | `eslint.config.mjs`: `js.recommended` (includes `no-empty`) + typescript-eslint recommended; lint-staged uses `--max-warnings=0`, but `lint` script has none; no TODO rule | `eslint . --max-warnings 0`; add `no-warning-comments` or ticket rule |
| 6   | One-command setup         | Partial | `package-lock.json` yes; no `.nvmrc`/`engines`/`packageManager`; README has scripts only                                                                                   | Add `engines`, `.nvmrc`, Requirements section                         |
| 7   | CI                        | Missing | No `.github/`                                                                                                                                                              | Workflow: `npm ci`, lint, prettier, test, build                       |
| 8   | Agent docs                | Missing | No `CLAUDE.md`/`AGENTS.md`                                                                                                                                                 | Add ~15 lines: commands, `src` map, "no new helper without search"    |

## Steps

1. **PR1 (S)** Docs + pins: add `CLAUDE.md` (commands, file map, rule to keep the API stable for wordle-clone and terminal-void), `.nvmrc`, `engines`, README Requirements. Files: `CLAUDE.md`, `.nvmrc`, `package.json`, `README.md`.
2. **PR2 (M)** CI: `.github/workflows/ci.yml` with `npm ci`, lint (`--max-warnings 0`), `prettier`, `test`, `build`; current action majors (checkout v7, setup-node v6). Files: workflow, `package.json` lint script.
3. **PR3 (S)** Errors: add `safePlay(audio)` helper that reports through an optional `onError`, replace the 7 `.catch(() => undefined)`; keep autoplay rejections quiet but surface decode/network ones. Add tests. Files: `src/createSoundTemplate.tsx`, `src/types.ts`, `src/utils.ts`.
4. **PR4 (L, optional)** Split `createSoundTemplate.tsx` (1268 lines) into hooks (`useAudioContext`, `useMusic`, `useChannels`), no behaviour change; resolve or ticket the TODO at `:474`. Only after PR3 tests exist.

## Not verified

Published entry points (`main` → `src`, build → `dist`), consumers' use of the API (wordle-clone depends on `^0.2.0`), test coverage (only `utils.test.ts`, 12 lines), runtime autoplay behaviour, whether `:1168` catch is user-visible. No builds run.
