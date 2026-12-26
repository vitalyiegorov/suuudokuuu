import { isPositiveNumber } from '@rnw-community/shared';

import { SeRatingBandsConstant } from '../constant/se-rating-bands.constant.ts';

import { getSeRatingBand } from './get-se-rating-band.util.ts';

import type { SeRatingBandCountInterface } from '../interface/se-rating-band-count.interface.ts';
import type { CompletedGameType } from '@suuudokuuu/progress';

export const historyGetRatingBandCounts = (completedGames: readonly CompletedGameType[]): readonly SeRatingBandCountInterface[] =>
    SeRatingBandsConstant.map(band => ({
        band,
        count: completedGames.filter(
            completedGame => isPositiveNumber(completedGame.rating) && getSeRatingBand(completedGame.rating)?.id === band.id
        ).length
    }));
