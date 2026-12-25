import { SE_CHAIN_LENGTH_INCREMENT } from '../constants/se-chain-length-increment.constant';
import { SE_CHAIN_LENGTH_THRESHOLDS } from '../constants/se-chain-length-thresholds.constant';
import { seLengthPricedBandMaximums } from '../constants/se-length-priced-band-maximums.constant';
import { seTechniqueRatings } from '../constants/se-technique-ratings.constant';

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
