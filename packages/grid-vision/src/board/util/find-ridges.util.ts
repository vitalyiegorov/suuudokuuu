import { RIDGE } from '../constant/ridge.constant';

import type { GrayImageInterface } from '../../image/interface/gray-image.interface';

const RIDGE_CONTRAST = 6;
const RIDGE_REACH = 3;
const STEP_CONTRAST = 24;
const STEP = 1;

const classifyRidge = (data: Float32Array, index: number, step: number, reachLimit: number): number => {
    const value = data[index] ?? 0;
    let kind = 0;

    for (let offset = step; offset <= reachLimit * step; offset += step) {
        const before = (data[index - offset] ?? 0) - value;
        const after = (data[index + offset] ?? 0) - value;

        if ((before >= RIDGE_CONTRAST && after >= RIDGE_CONTRAST) || (before <= -RIDGE_CONTRAST && after <= -RIDGE_CONTRAST)) {
            return RIDGE;
        }

        if (before - after >= STEP_CONTRAST || after - before >= STEP_CONTRAST) {
            kind = STEP;
        }
    }

    return kind;
};

export const findRidges = ({ width, height, data }: GrayImageInterface, isHorizontal: boolean): Uint8Array => {
    const ridges = new Uint8Array(width * height);
    const step = isHorizontal ? width : 1;
    const limit = isHorizontal ? height : width;

    for (let index = 0, y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1, index += 1) {
            const position = isHorizontal ? y : x;
            const margin = position < limit - 1 - position ? position : limit - 1 - position;

            ridges[index] = classifyRidge(data, index, step, margin < RIDGE_REACH ? margin : RIDGE_REACH);
        }
    }

    return ridges;
};
