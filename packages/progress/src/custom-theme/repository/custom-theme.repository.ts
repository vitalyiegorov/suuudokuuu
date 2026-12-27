import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Reactivity from "effect/reactivity/Reactivity";
import * as Schema from "effect/Schema";
import * as SqlClient from "effect/sql/SqlClient";
import * as SqlSchema from "effect/sql/SqlSchema";

import { ReactivityKeyEnum } from "../../@generic/enum/reactivity-key.enum.ts";
import { CustomThemeIdSchema } from "../schema/custom-theme-id.schema.ts";
import { CustomThemeSchema } from "../schema/custom-theme.schema.ts";

import type { CustomThemeType } from "../type/custom-theme.type.ts";

export class CustomThemeRepository extends Context.Service<CustomThemeRepository>()(
  "@suuudokuuu/progress/CustomThemeRepository",
  {
    make: Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      const reactivity = yield* Reactivity.Reactivity;
      const refreshThemes = sql.afterCommit(
        reactivity.invalidate([ReactivityKeyEnum.CustomThemes]),
      );
      const findAllThemes = SqlSchema.findAll({
        Request: Schema.Void,
        Result: CustomThemeSchema,
        execute: () => sql`SELECT * FROM custom_themes ORDER BY rowid`,
      });
      const upsertTheme = SqlSchema.void({
        Request: CustomThemeSchema,
        execute: (theme) =>
          sql`INSERT INTO custom_themes ${sql.insert(theme)} ON CONFLICT(id) DO UPDATE SET ${sql.update(theme, ["id"])}`,
      });
      const deleteTheme = SqlSchema.void({
        Request: CustomThemeIdSchema,
        execute: (id) => sql`DELETE FROM custom_themes WHERE id = ${id}`,
      });

      return {
        findAll: findAllThemes().pipe(Effect.orDie),
        upsert: (theme: CustomThemeType) =>
          upsertTheme(theme).pipe(Effect.andThen(refreshThemes), Effect.orDie),
        remove: (id: typeof CustomThemeIdSchema.Type) =>
          deleteTheme(id).pipe(Effect.andThen(refreshThemes), Effect.orDie),
      };
    }),
  },
) {
  static readonly layer = Layer.effect(CustomThemeRepository, CustomThemeRepository.make);
}
