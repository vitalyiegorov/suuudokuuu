import type { DecodedCorpusRatingInterface } from '../interface/decoded-corpus-rating.interface.ts';

const RATING_SCALE = 10;
const RATING_VALUE_MASK = 0x7f;
const CEILING_FLAG_BIT = 0x80;

export const decodeCorpusRating = (ratingByte: number): DecodedCorpusRatingInterface => {
    const scaledRating = ratingByte & RATING_VALUE_MASK;

    if (scaledRating === 0) {
        return { rating: null, isCeiling: false };
    }

    return {
        rating: scaledRating / RATING_SCALE,
        isCeiling: (ratingByte & CEILING_FLAG_BIT) !== 0
    };
};
