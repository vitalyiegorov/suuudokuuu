import { GRID_VISION } from '../../@generic/constant/grid-vision.constant';

import type { GrayImageInterface } from '../../image/interface/gray-image.interface';

const { PIXEL_CENTER, WARPED_GRID_SIZE } = GRID_VISION;

export const warpBoard = ({ width, height, data: source }: GrayImageInterface, homography: Float64Array): GrayImageInterface => {
    const [h00 = 0, h01 = 0, h02 = 0, h10 = 0, h11 = 0, h12 = 0, h20 = 0, h21 = 0, h22 = 0] = homography;
    const size = WARPED_GRID_SIZE;
    const center = PIXEL_CENTER;
    const lastColumn = width - 1;
    const lastRow = height - 1;
    const data = new Float32Array(size * size);

    for (let index = 0, row = 0; row < size; row += 1) {
        const y = row + center;
        const rowX = h01 * y;
        const rowY = h11 * y;
        const rowDepth = h21 * y;

        for (let column = 0; column < size; column += 1, index += 1) {
            const x = column + center;
            const depth = h20 * x + rowDepth + h22;
            let sourceX = (h00 * x + rowX + h02) / depth - center;
            let sourceY = (h10 * x + rowY + h12) / depth - center;

            if (sourceX <= 0) {
                sourceX = 0;
            } else if (sourceX > lastColumn) {
                sourceX = lastColumn;
            }

            if (sourceY <= 0) {
                sourceY = 0;
            } else if (sourceY > lastRow) {
                sourceY = lastRow;
            }

            const horizontalWeight = sourceX % 1;
            const verticalWeight = sourceY % 1;
            const left = sourceX - horizontalWeight;
            const top = sourceY - verticalWeight;
            const right = left < lastColumn ? left + 1 : lastColumn;
            const topRow = top * width;
            const bottomRow = (top < lastRow ? top + 1 : lastRow) * width;

            data[index] =
                ((source[topRow + left] ?? 0) * (1 - horizontalWeight) + (source[topRow + right] ?? 0) * horizontalWeight) *
                    (1 - verticalWeight) +
                ((source[bottomRow + left] ?? 0) * (1 - horizontalWeight) + (source[bottomRow + right] ?? 0) * horizontalWeight) *
                    verticalWeight;
        }
    }

    return { width: size, height: size, data };
};
