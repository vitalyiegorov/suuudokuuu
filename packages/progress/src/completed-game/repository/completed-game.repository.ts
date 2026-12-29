import * as Arr from "effect/Array";
import * as Clock from "effect/Clock";
import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Reactivity from "effect/reactivity/Reactivity";
import * as Schema from "effect/Schema";
import * as SqlClient from "effect/sql/SqlClient";
import * as SqlSchema from "effect/sql/SqlSchema";

import { ReactivityKeyEnum } from "../../@generic/enum/reactivity-key.enum.ts";
import { CompletedGameSchema } from "../schema/completed-game.schema.ts";
import { DailyResultSchema } from "../schema/daily-result.schema.ts";

import type { CompletedGameType } from "../type/completed-game.type.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";

const maxCompletedGamesPerDifficulty = 20;

export class CompletedGameRepository extends Context.Service<CompletedGameRepository>()(
  "@suuudokuuu/progress/CompletedGameRepository",
  {
    make: Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      const reactivity = yield* Reactivity.Reactivity;
      const refreshGames = sql.afterCommit(
        reactivity.invalidate([ReactivityKeyEnum.CompletedGames]),
      );
      const findAllGames = SqlSchema.findAll({
        Request: Schema.Void,
        Result: CompletedGameSchema,
        execute: () => sql`SELECT * FROM completed_games ORDER BY completed_at DESC, id DESC`,
      });
      const findDailyResults = SqlSchema.findAll({
        Request: Schema.Void,
        Result: DailyResultSchema,
        execute: () => sql`
                SELECT daily_day_number, encoded_state, elapsed_time, score, mistakes FROM completed_games
                WHERE id IN (SELECT MIN(id) FROM completed_games WHERE daily_day_number IS NOT NULL GROUP BY daily_day_number)
                ORDER BY daily_day_number DESC
            `,
      });
      const insertGame = SqlSchema.void({
        Request: CompletedGameSchema,
        execute: (game) => sql`INSERT INTO completed_games ${sql.insert(game)}`,
      });
      const insertGames = SqlSchema.void({
        Request: Schema.NonEmptyArray(CompletedGameSchema),
        execute: (games) => sql`INSERT INTO completed_games ${sql.insert(games)}`,
      });
      const trimGames = Effect.fnUntraced(function* (difficulty: DifficultyEnum) {
        const nowMs = yield* Clock.currentTimeMillis;

        yield* sql`
            DELETE FROM completed_games WHERE difficulty = ${difficulty} AND daily_day_number IS NULL AND id NOT IN (
                SELECT id FROM completed_games WHERE difficulty = ${difficulty} AND daily_day_number IS NULL
                ORDER BY completed_at > ${nowMs}, completed_at DESC, id DESC LIMIT ${maxCompletedGamesPerDifficulty}
            )
        `;
      });

      return {
        findAll: findAllGames().pipe(Effect.orDie),
        findDailyResults: findDailyResults().pipe(Effect.orDie),
        insert: (game: CompletedGameType) =>
          insertGame(game).pipe(
            Effect.andThen(trimGames(game.difficulty)),
            Effect.andThen(refreshGames),
            sql.withTransaction,
            Effect.orDie,
          ),
        insertMany: Effect.fn("CompletedGameRepository.insertMany")(function* (
          games: readonly CompletedGameType[],
        ) {
          if (!Arr.isReadonlyArrayNonEmpty(games)) {
            return;
          }

          yield* insertGames(games).pipe(
            Effect.andThen(
              Effect.forEach(
                new Set(games.map((game) => game.difficulty)),
                (difficulty) => trimGames(difficulty),
                {
                  concurrency: 1,
                  discard: true,
                },
              ),
            ),
            Effect.andThen(refreshGames),
            sql.withTransaction,
          );
        }, Effect.orDie),
      };
    }),
  },
) {
  static readonly layer = Layer.effect(CompletedGameRepository, CompletedGameRepository.make);
}
