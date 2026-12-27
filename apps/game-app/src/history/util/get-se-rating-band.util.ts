import { isDefined } from "@rnw-community/shared";

import { SeRatingBandsConstant } from "../constant/se-rating-bands.constant.ts";

import type { SeRatingBandInterface } from "../interface/se-rating-band.interface.ts";

export const getSeRatingBand = (rating: number): SeRatingBandInterface | null => {
  const band = SeRatingBandsConstant.find(
    (candidate) => rating >= candidate.minRating && rating <= candidate.maxRating,
  );

  return isDefined(band) ? band : null;
};
