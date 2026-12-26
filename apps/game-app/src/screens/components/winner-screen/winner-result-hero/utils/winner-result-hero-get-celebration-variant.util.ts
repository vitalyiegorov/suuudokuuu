import { DifficultyEnum } from '@suuudokuuu/generator';

import type { CelebrationPulseVariant } from '../../../../../chrome/constant/celebration-pulse.constant.ts';

export const winnerResultHeroGetCelebrationVariant = (difficulty: DifficultyEnum): CelebrationPulseVariant => {
    if (difficulty === DifficultyEnum.Infinity) {
        return 'infinity';
    }

    if (difficulty === DifficultyEnum.Hell) {
        return 'hell';
    }

    return 'default';
};
