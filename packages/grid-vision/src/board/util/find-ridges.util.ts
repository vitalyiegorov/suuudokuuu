import { RIDGE } from '../constant/ridge.constant.ts';

import type { GrayImageInterface } from '../../image/interface/gray-image.interface.ts';

const RIDGE_CONTRAST = 6;
const RIDGE_REACH = 3;
const STEP_CONTRAST = 24;
const STEP = 1;

export const findRidges = ({ width, height, data }: GrayImageInterface, isHorizontal: boolean): Uint8Array => {
    const ridges = new Uint8Array(width * height);
    const step = isHorizontal ? width : 1;
    const limit = isHorizontal ? height : width;

    for (let index = 0, y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1, index += 1) {
            const position = isHorizontal ? y : x;
            const margin = position < limit - 1 - position ? position : limit - 1 - position;
            const reachLimit = (margin < RIDGE_REACH ? margin : RIDGE_REACH) * step;
            const value = data[index]!;
            let kind = 0;

            for (let offset = step; offset <= reachLimit; offset += step) {
                const before = data[index - offset]! - value;
                const after = data[index + offset]! - value;

                if ((before >= RIDGE_CONTRAST && after >= RIDGE_CONTRAST) || (before <= -RIDGE_CONTRAST && after <= -RIDGE_CONTRAST)) {
                    kind = RIDGE;
                    break;
                }

                if (before - after >= STEP_CONTRAST || after - before >= STEP_CONTRAST) {
                    kind = STEP;
                }
            }

            ridges[index] = kind;
        }
    }

    return ridges;
};
