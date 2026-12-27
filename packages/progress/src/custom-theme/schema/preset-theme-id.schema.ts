import * as Schema from 'effect/Schema';

import { ThemeEnum } from '../enum/theme.enum.ts';

export const PresetThemeIdSchema = Schema.Enum(ThemeEnum);
