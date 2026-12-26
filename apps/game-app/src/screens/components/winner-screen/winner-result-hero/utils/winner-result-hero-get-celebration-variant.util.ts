import { DifficultyEnum } from '@suuudokuuu/generator';

import type { CelebrationPulseVariantType } from '../../../../../chrome/type/celebration-pulse-variant.type.ts';

export const winnerResultHeroGetCelebrationVariant = (difficulty: DifficultyEnum): CelebrationPulseVariantType => {
    if (difficulty === DifficultyEnum.Infinity) {
        return 'infinity';
    }

    if (difficulty === DifficultyEnum.Hell) {
        return 'hell';
    }

    return 'default';
};
