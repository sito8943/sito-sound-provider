# sito-sound-provider

Before changing code: load skill `sito-web` (releases: `sito-release`). This file only holds what is specific to this repo; it wins over the skill.
Published npm library (React audio provider factory: channels, tones, clips, music with fades). No app, no backend.

## Commands

- Lint: `npm run lint` (`--max-warnings 0`); format check: `npm run prettier` (fix: `npm run prettier:write`)
- Test: `npm test` (vitest); build: `npm run build` (`tsc` to `dist/`, the only code published; `prepack` runs it)
- Node ^22.13 (`.nvmrc`), npm with `package-lock.json`

## Structure

- `src/index.ts` public exports
- `src/createSoundTemplate.tsx` provider/hook factory (most logic)
- `src/types.ts` public types; `src/constants.ts` defaults
- `src/utils.ts` helpers (+ `utils.test.ts`), incl. `safePlay`/`reportAudioError`
- `src/useLocalStorage.ts` storage hook

## Hard rules (always)

- Relative imports end in `.js` (`./utils.js`): `tsc` keeps them as written and Node needs the extension.
- Keep the public API backward compatible: consumers are wordle-clone and terminal-void. Additive changes only; anything breaking needs a major/minor bump discussion first.
- Before writing a helper, search `src/utils.ts` and existing code; reuse or extend.
- Audio errors go through `reportAudioError`/`onError`, never a bare `.catch(() => undefined)`.

## Don't read

- `node_modules`, `dist`, `package-lock.json`
