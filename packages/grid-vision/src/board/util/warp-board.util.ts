import { GRID_VISION } from "../../@generic/constant/grid-vision.constant.ts";

import type { GrayImageInterface } from "../../image/interface/gray-image.interface.ts";

const { PIXEL_CENTER, WARPED_GRID_SIZE } = GRID_VISION;

export const warpBoard = (
  { width, height, data: source }: GrayImageInterface,
  homography: Float64Array,
  rowOffsets: Float32Array | null,
): GrayImageInterface => {
  const [h00 = 0, h01 = 0, h02 = 0, h10 = 0, h11 = 0, h12 = 0, h20 = 0, h21 = 0, h22 = 0] =
    homography;
  const size = WARPED_GRID_SIZE;
  const center = PIXEL_CENTER;
  const lastColumn = width - 1;
  const lastRow = height - 1;
  const data = new Float32Array(size * size);

  for (let column = 0; column < size; column += 1) {
    const x = column + center;
    const columnX = h00 * x;
    const columnY = h10 * x;
    const columnDepth = h20 * x;
    const firstY = center + (rowOffsets?.[column] ?? 0);

    for (let index = column, row = 0; row < size; row += 1, index += size) {
      const y = row + firstY;
      const depth = columnDepth + h21 * y + h22;
      let sourceX = (columnX + h01 * y + h02) / depth - center;
      let sourceY = (columnY + h11 * y + h12) / depth - center;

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
        (source[topRow + left]! * (1 - horizontalWeight) +
          source[topRow + right]! * horizontalWeight) *
          (1 - verticalWeight) +
        (source[bottomRow + left]! * (1 - horizontalWeight) +
          source[bottomRow + right]! * horizontalWeight) *
          verticalWeight;
    }
  }

  return { width: size, height: size, data };
};
