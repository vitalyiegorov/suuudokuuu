import * as Schema from "effect/Schema";

import { ColorSchemaEnum } from "../enum/color-schema.enum.ts";

import { CustomThemeIdSchema } from "./custom-theme-id.schema.ts";
import { PresetThemeIdSchema } from "./preset-theme-id.schema.ts";
import { ThemeColorsSchema } from "./theme-colors.schema.ts";

export const CustomThemeSchema = Schema.Struct({
  id: CustomThemeIdSchema,
  name: Schema.String,
  schemaVersion: Schema.Number,
  sourceTheme: PresetThemeIdSchema,
  colors: Schema.fromJsonString(
    Schema.Struct({
      [ColorSchemaEnum.Light]: ThemeColorsSchema,
      [ColorSchemaEnum.Dark]: ThemeColorsSchema,
    }),
  ),
  createdAt: Schema.Number,
  updatedAt: Schema.Number,
});
