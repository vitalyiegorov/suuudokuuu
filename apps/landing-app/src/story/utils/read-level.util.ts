import { LEVEL_COUNT } from '../constants/tile-layout.constant.ts';

import { smoothBetween } from './story-math.util.ts';

export const readLevel = (hold: number): number => {
    const reached = hold * LEVEL_COUNT;
    const index = Math.min(LEVEL_COUNT - 1, Math.floor(reached));

    return index === LEVEL_COUNT - 1 ? index : index + smoothBetween(0.7, 1, reached - index);
};
