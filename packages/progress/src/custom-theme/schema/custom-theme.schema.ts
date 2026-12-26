import * as Schema from 'effect/Schema';

import { ColorSchemaEnum } from '../enum/color-schema.enum';

import { CustomThemeIdSchema } from './custom-theme-id.schema';
import { PresetThemeIdSchema } from './preset-theme-id.schema';
import { ThemeColorsSchema } from './theme-colors.schema';

export const CustomThemeSchema = Schema.Struct({
    id: CustomThemeIdSchema,
    name: Schema.String,
    schemaVersion: Schema.Number,
    sourceTheme: PresetThemeIdSchema,
    colors: Schema.fromJsonString(Schema.Struct({ [ColorSchemaEnum.Light]: ThemeColorsSchema, [ColorSchemaEnum.Dark]: ThemeColorsSchema })),
    createdAt: Schema.Number,
    updatedAt: Schema.Number
});
