import { dilateMask } from './dilate-mask.util.ts';

import type { BinaryImageInterface } from '../interface/binary-image.interface.ts';

export const keepThinInk = (mask: BinaryImageInterface, radius: number): BinaryImageInterface => {
    const solid = dilateMask(dilateMask(mask, radius, 0), radius).data;
    const data = mask.data.slice();

    const { length } = data;

    for (let index = 0; index < length; index += 1) {
        if (solid[index] === 1) {
            data[index] = 0;
        }
    }

    return { ...mask, data };
};
