---
name: effect
description: Mandatory before writing or reviewing ANY logic in this repo - async, IO, errors, services, SQL persistence, background work, React data fetching, state, logging, time, concurrency or tests. All logic is Effect v4 (effect@4); load this skill first.
---

# Effect in Suuudokuuu

Every effectful line is Effect. No Promise/async logic, `try`/`throw`, `new Promise`, `setTimeout` loops or cancelled-flag fetches outside the edges below. Pure code (grid math, solvers, parsers, encoders, mappers) stays plain TypeScript.

## API truth, in order

1. `node_modules/effect/AGENTS.md` and `node_modules/effect/ai-docs/src/**` (ships with the pinned version), then `node_modules/effect/dist/*.d.ts` and `node_modules/effect/src`.
2. `https://github.com/Effect-TS/effect/blob/main/LLMS.md`.
3. The repo's root `AGENTS.md` "## Effect" section and `apps/game-app/AGENTS.md` "State And Persistence".
4. Migrating leftover v3 code: the `effect-v3-to-v4` skill. Never write v3 APIs (`Effect.Service`, `Context.Tag`, `catchAll`); v4 is `Context.Service`, `Effect.catch`.

## Repo layout

- `packages/progress` (`@suuudokuuu/progress`): persisted row models (`Model.Class` / `Schema.Struct`), JSON-column schemas, the migration record, reactivity key constants, repositories, tagged errors, and the domain services (current run, finishing a run into history and stats, backup).
- `apps/game-app`: platform SQL layers (native op-sqlite, web wa-sqlite), `src/storage/layer/app.layer.ts` (provides progress's `ProgressLayer`), the two runtimes in `src/storage/runtime`, atom helpers, boot gate. No unit tests here.
- `packages/test-kit` (`@suuudokuuu/test-kit`): `makeTestSqlLayer()` (in-memory SQLite + progress migrations + Reactivity) and the coverage threshold check.

## Repo patterns

- Imports by subpath only: `import * as Effect from 'effect/Effect'`, never the `effect` barrel.
- Functions: service methods are `m: Effect.fn('X.m')(function* (...) {...})` in the object returned by `make`, named after the service; hot-loop helpers are `make` locals with `Effect.fnUntraced`. A method that only passes a call on is the dependency's method itself (`m: dep.m`), and one that adapts its arguments is a plain arrow. Neither uses `Effect.fn`.
- Services: every service and repository is `class X extends Context.Service<X>()('@suuudokuuu/<pkg>/X', { make: Effect.gen(function* () { const dep = yield* Dep; ...; return { m } }) }) { static readonly layer = Layer.effect(X, X.make).pipe(Layer.provide(Dep.layer)) }` (`make: Effect.succeed({...})` without dependencies). No constructors, no `this`: dependencies resolve once at the top of `make`; helpers, constants and state are `make` locals. Callers use only the tag (`yield* X`, `Effect.flatMap(X, x => ...)`, never `X.use`). Pure code stays plain with no tag. Register each layer in progress's `ProgressLayer`.
- SQL: repositories are services over `SqlClient.SqlClient`, returning Effects; atomic work is `sql.withTransaction(effect)`. Schema changes are a new migration in the progress migration record, never an edit of a shipped one. Everything above the platform layer depends only on `SqlClient` and `Reactivity`.
- Errors: every expected failure is a `Schema.TaggedError` class in `error/<name>.error.ts`, whether or not a caller handles it yet; a bug or a broken invariant is a defect. A foreign Promise/SDK/browser/native call that can fail is wrapped once, at that boundary, with `Effect.tryPromise`/`Effect.try` and a `catch` that returns the named error of that capability, keeping the `cause`; `Effect.promise`/`Effect.sync` are only for calls that cannot fail. A named error no caller can use ends at its module's edge with `Effect.orDie`. Recover only at edges with `Effect.catchTag`/`catchTags`/`catch`. Log failures once at the edge.
- Validation: Effect `Schema` at boundaries (`Schema.decodeUnknownEffect`, `Schema.fromJsonString` for JSON columns). No zod.
- Concurrency and time: `Schedule`, `Effect.retry`/`repeat`, `Effect.timeout`, `Effect.sleep`, `Semaphore`, `FiberMap`/`FiberSet`, `Effect.acquireRelease`. No `Promise.race`, generation counters or boolean cancel flags.
- Reactivity: reads are atoms (`appAtomRuntime.factory.withReactivity([keys])(appAtomRuntime.atom(effect))`, families via `Atom.family`) read with `useAtomValue`. Every repository write ends with `sql.afterCommit(reactivity.invalidate([keys]))` (exceptions: `packages/progress/AGENTS.md`) with key constants from progress. The run clock has its own key.
- Runtime edges (`apps/game-app/src/storage/runtime/app.runtime.ts`): `appRuntime` (`ManagedRuntime`) runs commands via `runPromise` / `runFork`; the rejection is the original error, so `getErrorMessage(error)` keeps working. When an effect must start from `useEffect`, `runFork` and interrupt the fiber in cleanup. Never `useEffect` + async + cancelled flag.
- Boot: a keep-alive atom runs migrations and seeds the default settings row; the root layout renders nothing until it succeeds.
- Logging: use `Effect.logDebug`/`logError` and `Effect.tapCause(Effect.logError)` at edges. Never `console.*`.
- Tests: `bun test` with `@effect/vitest` (everything else, `expect` included, comes from `bun:test`), `it.effect` (and `it.layer` for shared layers) in `packages/<pkg>/test/**/*.test.ts` and `tests/*`, never `async` test bodies or `runPromise` inside a test. Provide the database with `makeTestSqlLayer()` from `packages/test-kit`. Assert failures with `Effect.flip`/`Effect.exit`; time-dependent tests use `TestClock`. `app` and `landing` host no test files.

## Before finishing

Run the checks as the "Commands" section of the root `AGENTS.md` says; check no `async`, `await`, `try`, `throw`, `new Promise`, `Effect.runPromise`/`runSync` in services.
