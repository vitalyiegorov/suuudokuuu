import { RatingExplainerCeilingParamValue } from '../constant/rating-explainer-ceiling-param-value.constant.ts';

import { formatSeRatingValue } from './format-se-rating-value.util.ts';

const NotCeilingParamValue = '0';

export const getRatingExplainerHref = (rating: number, isCeiling: boolean) => ({
    pathname: '/rating-explainer/[rating]' as const,
    params: {
        rating: formatSeRatingValue(rating, false),
        isCeiling: isCeiling ? RatingExplainerCeilingParamValue : NotCeilingParamValue
    }
});
