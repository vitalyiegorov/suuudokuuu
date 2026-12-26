import { getPositionBit } from './get-position-bit.util.ts';
import { hasMaskPosition } from './has-mask-position.util.ts';

export const getMaskPositions = (mask: number): number[] => {
    const positions: number[] = [];

    for (let position = 0; getPositionBit(position) <= mask; position += 1) {
        if (hasMaskPosition(mask, position)) {
            positions.push(position);
        }
    }

    return positions;
};
