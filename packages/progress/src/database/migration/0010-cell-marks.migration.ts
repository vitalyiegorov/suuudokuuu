import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

export const migration0010CellMarks = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;

  yield* sql`ALTER TABLE current_run ADD COLUMN cell_marks TEXT NOT NULL DEFAULT '{}'`;
  yield* sql`ALTER TABLE settings ADD COLUMN show_color_marks INTEGER NOT NULL DEFAULT 1`;
});
