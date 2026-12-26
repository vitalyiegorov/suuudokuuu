# Test Kit

Development tools that the tests of other packages share. Nothing here ships, and the package never starts a release (`exclude-paths` in `release-please-config.json`).

- `makeTestSqlLayer()` is an in-memory SQLite database with the migrations of `@suuudokuuu/progress` applied. `makeTestSqlClientLayer()` is the same database without migrations, for the migration tests.
- `scripts/check-coverage.ts` holds a package to its line and function limits. The `test:coverage` scripts of the packages call it after `bun test --coverage`.

`progress` uses this package in its tests, and this package imports `progress` by name. Keep it a dev dependency everywhere, so the cycle never reaches the app.
