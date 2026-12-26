import { LEVEL_COUNT } from '../constant/level-count.constant.ts';

import { smoothBetween } from './smooth-between.util.ts';

export const readLevel = (hold: number): number => {
    const reached = hold * LEVEL_COUNT;
    const index = Math.min(LEVEL_COUNT - 1, Math.floor(reached));

    return index === LEVEL_COUNT - 1 ? index : index + smoothBetween(0.7, 1, reached - index);
};
