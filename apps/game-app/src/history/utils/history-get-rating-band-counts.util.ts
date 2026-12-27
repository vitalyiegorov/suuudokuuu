import { isPositiveNumber } from '@rnw-community/shared';

import { seRatingBands } from '../constants/se-rating-band.constant.ts';

import { getSeRatingBand } from './get-se-rating-band.util.ts';

import type { SeRatingBandCountInterface } from '../interfaces/se-rating-band-count.interface.ts';
import type { CompletedGameType } from '@suuudokuuu/progress';

export const historyGetRatingBandCounts = (completedGames: readonly CompletedGameType[]): readonly SeRatingBandCountInterface[] =>
    seRatingBands.map(band => ({
        band,
        count: completedGames.filter(
            completedGame => isPositiveNumber(completedGame.rating) && getSeRatingBand(completedGame.rating)?.id === band.id
        ).length
    }));
