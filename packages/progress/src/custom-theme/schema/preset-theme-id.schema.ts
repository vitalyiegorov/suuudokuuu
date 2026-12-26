import * as Schema from 'effect/Schema';

import { ThemeEnum } from '../enum/theme.enum';

export const PresetThemeIdSchema = Schema.Enum(ThemeEnum);
