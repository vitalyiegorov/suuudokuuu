import { DifficultyEnum } from '@suuudokuuu/generator';

import { ThemeEnum } from '../../../src/custom-theme/enum/theme.enum.ts';

import type { SettingsType } from '../../../src/settings/type/settings.type.ts';

export const initialSettings: SettingsType = {
    allowHintsOnHardDifficulties: false,
    calmMode: false,
    cellMargin: 5,
    fontSize: 'm',
    hasTimer: true,
    hasVibration: true,
    isDarkColorSchema: false,
    isLeftHanded: false,
    keepActiveCell: true,
    keepExhaustedDigits: true,
    language: 'en',
    lastGameChallengeMode: false,
    lastGameDifficulty: DifficultyEnum.Easy,
    lastGameMaxMistakes: 3,
    lastStatsDifficulty: DifficultyEnum.Easy,
    motionPreference: 'system',
    showActiveCandidates: true,
    showAreas: true,
    showComboAnimation: true,
    showFilledNumbers: true,
    showIdenticalNumbers: true,
    theme: ThemeEnum.BlackAndWhite
};
