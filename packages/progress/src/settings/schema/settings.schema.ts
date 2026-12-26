import * as Schema from 'effect/Schema';

import { DifficultySchema } from '../../@generic/schema/difficulty.schema.ts';
import { CustomThemeIdSchema } from '../../custom-theme/schema/custom-theme-id.schema.ts';
import { PresetThemeIdSchema } from '../../custom-theme/schema/preset-theme-id.schema.ts';
import { CellMargin } from '../constant/cell-margin.constant.ts';
import { FontSizes } from '../constant/font-sizes.constant.ts';
import { Languages } from '../constant/languages.constant.ts';
import { MotionPreferences } from '../constant/motion-preferences.constant.ts';

export const SettingsSchema = Schema.Struct({
    hasVibration: Schema.BooleanFromBit,
    hasTimer: Schema.BooleanFromBit,
    showAreas: Schema.BooleanFromBit,
    showIdenticalNumbers: Schema.BooleanFromBit,
    showComboAnimation: Schema.BooleanFromBit,
    showFilledNumbers: Schema.BooleanFromBit,
    showActiveCandidates: Schema.BooleanFromBit,
    keepActiveCell: Schema.BooleanFromBit,
    keepExhaustedDigits: Schema.BooleanFromBit,
    allowHintsOnHardDifficulties: Schema.BooleanFromBit,
    isLeftHanded: Schema.BooleanFromBit,
    calmMode: Schema.BooleanFromBit,
    motionPreference: Schema.Literals(MotionPreferences),
    fontSize: Schema.Literals(FontSizes),
    language: Schema.Literals(Languages),
    theme: Schema.Union([CustomThemeIdSchema, PresetThemeIdSchema]),
    isDarkColorSchema: Schema.BooleanFromBit,
    cellMargin: Schema.Literals(CellMargin),
    lastGameDifficulty: DifficultySchema,
    lastGameMaxMistakes: Schema.Number,
    lastGameChallengeMode: Schema.BooleanFromBit,
    lastStatsDifficulty: DifficultySchema
});
