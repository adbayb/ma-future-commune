# AGENTS.md

This repo is `ma-future-commune`: A city benchmark website.
Scaffolded with `@adbayb/stack`; workflow scripts delegate to the `stack` binary.

> Extend any section below as rules emerge.

## Project overview

- `ma-future-commune`: A city benchmark website.
- Repository: `git@github.com:adbayb/ma-future-commune.git` (`adbayb/ma-future-commune`).
- `ma-future-commune/`: private Astro static site (React views, `@adbayb/design-system`, a hydrated search component and inline progressive-enhancement scripts), deployed to GitHub Pages at `https://adbayb.github.io/ma-future-commune/` by the `deploy` job of `.github/workflows/continuous-delivery.yml`. Content is in French.
- `ma-future-commune/src/`: one hexagonal application without a slice folder; see Hexagonal architecture below.
- Build data source: `DATA_SOURCE=fake` (default) uses offline samples; `snapshot` reads `SNAPSHOT_FILE` (default `snapshot/cities.json`, relative to `ma-future-commune/`). Public APIs are called separately by `pnpm --filter ma-future-commune ingest <sample|source|assemble> ...` (run without arguments for usage); the national directory has no population threshold. The delivery workflow's `ingest` job checks a sample then ingests every source in one process (`ingest sources`, which iterates `SOURCE_NAMES`; checkpoints are cached so a timed-out run resumes), `refresh-snapshot` assembles them (reusing a failed source's previous file when recent) and publishes validated snapshots on scheduled/manual runs, and `deploy` builds from the latest snapshot. Run it manually to bootstrap the first snapshot. Builds are not cached because snapshot files are ignored.
- City pages are full static HTML rendered by Astro (no client-side restoration); GitHub Pages accepts the compressed site (about 400 MB for 35,000 communes), so CI budgets the compressed size at 900 MB.
- Root configs: `oxlint.config.ts` extends the `@adbayb/stack` preset (Astro override), `oxfmt.config.ts` re-exports its preset; `tsconfig.json` extends the shared preset; `turbo.json` is local. Extend, don't replace.
- Workspace: `ma-future-commune`, `tools/*` (`pnpm-workspace.yaml`, `saveExact`). Add nested `AGENTS.md` for package-specific rules; nearest wins.

## Instruction precedence

`AGENTS.md` applies to its subtree; nearest wins on conflicts. Repo rules override skill defaults; each skill owns its internal precedence.

## Hexagonal architecture

Use the `software-design` skill's `architecture-styles.md` for general hexagonal rules; the following are repository-specific boundaries:

- Keep `hexagon/` free of I/O, frameworks, adapters, and startup imports. Use cases implement driver ports and receive driven ports as dependencies; driven adapters implement those ports. Driver code calls driver ports; supporting views receive prepared data and do not each need a port.
- `hexagon/index.ts` is the only hexagon entrypoint for adapters and startup. Export only domain entity classes (as values), port types, and use-case classes there, not output types, helper types or functions, constants, or constructor dependency types.
- Domain entities are classes, data-only ones included (public readonly fields, a constructor taking `Pick<Entity, ...>`, instance methods, `private static` helpers; nested sub-object types stay private), exported as values from the barrel so adapters, fake samples, and tests can `new` them; no function or type exceptions. Driver port outputs are plain data (no methods). JSON source snapshots lose prototypes: `src/startup/snapshot` rehydrates every lookup entity (`hydrate-lookup-entry.ts`; add each new lookup entity there). Every domain file exports exactly one class and nothing else (enforced by `domain-exports.test.ts`); domain logic such as `CityBenchmark.compute` or `Percentage.of` is a static method. Other classes are ports' implementations (use cases, adapters, HTTP clients).
- Inside a class, helpers used only by that class are `private static` (or private instance methods when they need `this`) rather than module-level functions. Keep a module-level function only when it is exported, shared by several classes, or called by a module constant at load time (for example `toM`/`toT` in the aircraft-noise adapter).
- Export at most one domain entity per entity file; keep its subordinate types private. Each `*-port.ts` exports only its port; keep input/output and other supporting types private. Derive needed types from port methods, entity properties, or use-case constructors instead of exporting them.
- Put provider implementations in `adapters/`, grouped by provider. Fake adapters are colocated with the real adapter of each port as `fake-<entity>-adapter.ts` in the provider folder (one class per port, private sample data, extending the shared `adapters/city-data-lookup/fake-city-data-lookup-adapter.ts`); `startup/create-adapters.ts` composes them. Production adapters must not import startup or other adapter implementations; shared HTTP clients, batching, and parsing live in `adapters/http/` and are imported through its `index.ts`. Test composition may import startup.
- Startup owns composition: `startup/create-adapters.ts` provides the shared fake and real adapter factories; `startup/astro/` and `startup/snapshot/` own their respective entrypoints. Each has an `index.ts` that is its executable entrypoint (no barrel): `startup/astro/index.ts` wires the data source for the pages and `startup/snapshot/index.ts` is the ingest CLI. Import the specific module you need (for example `startup/snapshot/city-snapshot`), never a startup `index.ts` from another entrypoint.
- `startup/astro/pages/` holds Astro route entrypoints and passes data and metadata to `startup/astro/views/`; views must not import composition or startup wiring. Register routes in `ma-future-commune/astro.config.ts` (`ROUTES`), not `src/pages/`. Supporting views and build helpers belong under startup, not in `adapters/` solely because they use Astro or React.
- `startup/snapshot/` owns the shared snapshot format and ingestion; Astro imports the format modules directly. Snapshot builds render validated, precomputed profiles directly rather than rerunning use cases; fake builds use the wired use cases.

## Bootstrap

- Match `devEngines` in root `package.json` (Node, pnpm) before running anything.
- `stack create` already runs `pnpm install` and `stack install`; when cloning instead, run `pnpm install --frozen-lockfile` (its lifecycle runs `stack install`).
- `stack install` writes `.git/hooks/pre-commit` (`stack fix` on staged files, then `git add -A`) and `commit-msg` (`stack check --filter commit`). Re-run if missing.

## Commands

Root scripts are thin wrappers; use them, not raw tools.

- `pnpm build` -> `stack build`: turbo build of the static site to `ma-future-commune/dist/**` via Astro (offline by default).
- `pnpm check` -> `stack check`: build + dependency/template/format/code checks; commit checks are separate (`--filter commit` or hook).
- `pnpm fix` -> `stack fix`: build, then oxlint + oxfmt autofix.
- `pnpm test` -> `stack test`: turbo tests, build first.
- `pnpm start` / `pnpm watch`: turbo start/watch runs (package-defined).
- `pnpm migrate` -> `stack migrate`: bumps `@adbayb/stack` to latest, then 3-way merges its template changes; resolve conflict markers, keep intentional local edits.
- `pnpm clean` -> `stack clean`: removes git-ignored files and `node_modules/.cache`; keeps installed dependencies/`.env*`; never hand-delete `dist/`.
- `pnpm release:changelog` adds a changeset; `release:{version,snapshot,publish}` run only in `.github/workflows/continuous-delivery.yml`.

Focused: `pnpm check --filter <code|formatting> [files...]` (files only apply to these filters), `pnpm check --filter <dependency|template|commit>`, `pnpm fix [files...]`, `pnpm --filter <package> test`. CI: install -> build -> check -> test.

### Testing

- Use Vitest with its `expect` assertions and `vi` mocking APIs.
- Run `pnpm check` and `pnpm test` before finishing; fix regressions, report pre-existing failures.
- Test design and baseline handling: `software-design` reference `testing-refactoring.md`.

## Code style guidelines

Use `pnpm fix` for formatting and lint autofixes; never hand-format.

Name files/folders in kebab-case unless tooling-mandated (`README.md`).

Design/style defaults: the `software-design` skill (SKILL.md + references). Load the repo copy when present; otherwise ask before installing it (`pnpm dlx skills add adbayb/stack --skill software-design -g`). Add repo-specific rules here; if it cannot load, follow local conventions and ask before structural changes.

## Security considerations

- Never commit secrets; use env vars, keep `.env*` ignored, and never log/print them.
- Code-level security rules: `software-design` reference `security.md`.
- Pin devDependencies exactly (`saveExact`, `workspace:*` locally); use caret for `dependencies` and `peerDependencies` (`workspace:^` for local deps); peer ranges stay explicit. `stack check` enforces; review Renovate.

## PR instructions

- Conventional Commits for PR titles and commits (commitlint + hooks).
- Before review: required checks green; changeset for non-internal changes (`pnpm release:changelog`).
- Do not commit, push, force-push, or publish unless asked; preserve unrelated worktree edits.
