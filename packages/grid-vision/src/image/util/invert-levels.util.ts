import { GRID_VISION } from '../../@generic/constant/grid-vision.constant';

const { MAXIMUM_GRAY } = GRID_VISION;

export const invertLevels = (levels: Float32Array): Float32Array => {
    const { length } = levels;
    const inverted = new Float32Array(length);
    const white = MAXIMUM_GRAY;

    for (let pixel = 0; pixel < length; pixel += 1) {
        inverted[pixel] = white - (levels[pixel] ?? 0);
    }

    return inverted;
};
