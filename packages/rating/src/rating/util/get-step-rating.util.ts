import { SE_CHAIN_LENGTH_INCREMENT } from '../constant/se-chain-length-increment.constant.ts';
import { SE_CHAIN_LENGTH_THRESHOLDS } from '../constant/se-chain-length-thresholds.constant.ts';
import { seLengthPricedBandMaximums } from '../constant/se-length-priced-band-maximums.constant.ts';
import { seTechniqueRatings } from '../constant/se-technique-ratings.constant.ts';

import type { TechniqueResultInterface } from '@suuudokuuu/techniques';

const SE_RATING_DECIMAL_SCALE = 10;

const getChainLengthDifficulty = (chainLength: number): number =>
    SE_CHAIN_LENGTH_THRESHOLDS.filter(threshold => chainLength > threshold).length * SE_CHAIN_LENGTH_INCREMENT;

export const getStepRating = (step: TechniqueResultInterface): number => {
    const techniqueRating = seTechniqueRatings[step.technique];
    const bandMaximum = seLengthPricedBandMaximums.get(step.technique) ?? 0;
    const chainLength = step.chainLength ?? 0;

    if (bandMaximum <= 0 || chainLength <= 0) {
        return techniqueRating;
    }

    const chainRating =
        Math.round((techniqueRating + getChainLengthDifficulty(chainLength)) * SE_RATING_DECIMAL_SCALE) / SE_RATING_DECIMAL_SCALE;

    return Math.min(chainRating, bandMaximum);
};
