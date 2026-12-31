# Progress

## Structure

- `src/progress` is the root module: `ProgressLayer` merges the layer of every service. No other module in `src` may import it.
- Each stored table has one module that owns its schema, repository and service: `settings`, `custom-theme`, `completed-game`, `difficulty-stats`, `player-stats`, `current-run` and `store-review`. Only a module's own service reads and writes its table. Other modules and the app call that service, and `src/index.ts` never exports a repository.
- In `current-run`, `RunTimeline` works out how a move, an undo, a hint or a pause marker changes a run and touches no storage. `CurrentRunService` loads and saves the run, and owns its clock and phases. Every write of the run goes through `makeRunWrites`: `writeAfter` holds a write until the screen has painted, and any later write releases it first, so writes keep their call order. `FinishedRunService` writes a finished run to the history and the statistics.
- `src/backup` has no table. `BackupService` reads and merges the exported tables through their services. Each `merge` is atomic on its own, and an import runs all four in one transaction.
- `src/scoring` is the pure score calculation, `src/database` the migrations and the column name transforms.
- `src/@generic` holds only the reactivity keys, the difficulty schema and the transaction helper of the services.
- A new migration is `src/database/migration/<number>-<name>.migration.ts`. Its export is `migration<number><Name>`, such as `migration0010FooBar`. The nine shipped ones keep the names they were released with, so the lint rule for export names skips exactly those files.

## Storage Contracts

Persisted settings literals in `src/settings/schema/settings.schema.ts` are a storage compatibility contract. Removing a font size, language, motion preference, cell margin, theme, or difficulty value requires a new SQL migration that rewrites existing rows before the narrowed schema decodes them. Additions preserve existing values.

The backup file written by `BackupService` is a storage compatibility contract too. It carries completed games, difficulty stats, player stats and custom themes in their decoded shapes under `version: 1`; settings, the current run and store review claims are device-local and never exported. Import merges in one transaction and must stay idempotent: games are unioned by difficulty, completion time and encoded state, stat counters and records take the larger or better value (stats are aggregates of games that are trimmed, so they cannot be summed or recomputed without double counting), day numbers are unioned, and a custom theme is replaced only by a copy with a newer `updatedAt`. Narrowing an exported schema requires a new version that still decodes the older ones.

A write publishes its reactivity keys with `sql.afterCommit(reactivity.invalidate([keys]))`: readers refresh after the outermost commit, and not at all after a rollback. `reactivity.mutation` on the service a repository reads in `make` would refresh while the transaction is still open. A repository that opens its own transaction registers the refresh inside it, so an interruption cannot separate the two. A service runs several writes with `makeAtomically`, which also merges equal keys, so readers read once per commit.

Store review claims are internal transaction state read only by `StoreReviewService`. They have no reactive subscribers, so their writes publish no keys.

`SettingsService.initialize` runs inside the boot atom before any settings reader exists, so it must not publish its key either: invalidating the settings atoms mid-boot rebuilds them re-entrantly, and the nested query overflows the wa-sqlite WASM stack on WebKit (PR #558 web E2E, `RangeError: Maximum call stack size exceeded`).
