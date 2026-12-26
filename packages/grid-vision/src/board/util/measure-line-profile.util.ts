import { GRID_VISION } from '../../@generic/constant/grid-vision.constant.ts';
import { LINE_STRIP_LENGTH } from '../constant/line-strip-length.constant.ts';

import type { BinaryImageInterface } from '../../image/interface/binary-image.interface.ts';

const { CELL_SIZE, WARPED_GRID_SIZE } = GRID_VISION;

export const measureLineProfile = (mask: BinaryImageInterface, isVertical: boolean, stripCenter: number): Float32Array => {
    const size = WARPED_GRID_SIZE;
    const minimumRunLength = CELL_SIZE;
    const profile = new Float32Array(size);
    const { data } = mask;
    const alongStep = isVertical ? size : 1;
    const positionStep = isVertical ? 1 : size;
    const firstAlong = (stripCenter - LINE_STRIP_LENGTH / 2) * alongStep;
    const endAlong = firstAlong + LINE_STRIP_LENGTH * alongStep;

    for (let position = 0; position < size; position += 1) {
        const offset = position * positionStep;
        let runLength = 0;
        let total = 0;

        for (let index = offset + firstAlong; index < offset + endAlong; index += alongStep) {
            if (data[index] === 1) {
                runLength += 1;
            } else {
                total += runLength >= minimumRunLength ? runLength : 0;
                runLength = 0;
            }
        }

        profile[position] = total + (runLength >= minimumRunLength ? runLength : 0);
    }

    return profile;
};
