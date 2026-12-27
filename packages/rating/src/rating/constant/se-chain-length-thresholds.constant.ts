import { SE_BAND_MAXIMUM } from "./se-band-maximum.constant.ts";
import { SE_CHAIN_LENGTH_INCREMENT } from "./se-chain-length-increment.constant.ts";
import { SE_CHAIN_RATING_MINIMUM } from "./se-chain-rating-minimum.constant.ts";

const SE_CHAIN_LENGTH_FIRST_THRESHOLD = 4;
const SE_CHAIN_LENGTH_EVEN_GROWTH_FACTOR = 4 / 3;
const SE_CHAIN_LENGTH_ODD_GROWTH_FACTOR = 3 / 2;

const createChainLengthThresholds = (): number[] => {
  const thresholdCount = Math.round(
    (SE_BAND_MAXIMUM.chain - SE_CHAIN_RATING_MINIMUM) / SE_CHAIN_LENGTH_INCREMENT,
  );
  const thresholds: number[] = [];
  let threshold = SE_CHAIN_LENGTH_FIRST_THRESHOLD;

  while (thresholds.length < thresholdCount) {
    thresholds.push(threshold);
    threshold = Math.round(
      threshold *
        (thresholds.length % 2 === 0
          ? SE_CHAIN_LENGTH_EVEN_GROWTH_FACTOR
          : SE_CHAIN_LENGTH_ODD_GROWTH_FACTOR),
    );
  }

  return thresholds;
};

export const SE_CHAIN_LENGTH_THRESHOLDS = createChainLengthThresholds();
