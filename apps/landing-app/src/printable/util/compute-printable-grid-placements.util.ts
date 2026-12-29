import { PRINTABLE_PAGE } from "../constant/printable-page.constant.ts";

import type { PrintableGridPlacementInterface } from "../interface/printable-grid-placement.interface.ts";

const CONTENT_WIDTH = PRINTABLE_PAGE.WIDTH - PRINTABLE_PAGE.MARGIN * 2;
const CONTENT_HEIGHT = PRINTABLE_PAGE.CONTENT_TOP - PRINTABLE_PAGE.CONTENT_BOTTOM;
const MINIMUM_COLUMN_GAP = 28;
const MAXIMUM_COLUMN_GAP = 52;
const MINIMUM_ROW_GAP = 18;
const MAXIMUM_ROW_GAP = 48;
const TWO_COLUMN_GRID_COUNT = 4;
const THREE_COLUMN_GRID_COUNT = 12;

const countColumns = (gridsPerPage: number): number => {
  if (gridsPerPage >= THREE_COLUMN_GRID_COUNT) {
    return 3;
  }

  return gridsPerPage >= TWO_COLUMN_GRID_COUNT ? 2 : 1;
};

export const computePrintableGridPlacements = (
  gridsPerPage: number,
  isRightToLeft: boolean,
): PrintableGridPlacementInterface[] => {
  const columns = countColumns(gridsPerPage);
  const rows = Math.ceil(gridsPerPage / columns);
  const maximumRowPitch = CONTENT_HEIGHT / rows;
  const size = Math.min(
    (CONTENT_WIDTH - (columns - 1) * MINIMUM_COLUMN_GAP) / columns,
    maximumRowPitch - PRINTABLE_PAGE.LABEL_HEIGHT - MINIMUM_ROW_GAP,
  );
  const columnGap = Math.min(
    MAXIMUM_COLUMN_GAP,
    (CONTENT_WIDTH - columns * size) / Math.max(1, columns - 1),
  );
  const columnPitch = size + columnGap;
  const left = (PRINTABLE_PAGE.WIDTH - columns * columnPitch + columnGap) / 2;
  const rowPitch = Math.min(maximumRowPitch, size + PRINTABLE_PAGE.LABEL_HEIGHT + MAXIMUM_ROW_GAP);
  const usedHeight = rows * rowPitch - (rowPitch - size - PRINTABLE_PAGE.LABEL_HEIGHT);
  const firstRowTop =
    PRINTABLE_PAGE.CONTENT_TOP - (CONTENT_HEIGHT - usedHeight) / 2 - PRINTABLE_PAGE.LABEL_HEIGHT;

  return Array.from({ length: gridsPerPage }, (_, index) => {
    const column = index % columns;

    return {
      x: left + (isRightToLeft ? columns - 1 - column : column) * columnPitch,
      top: firstRowTop - Math.floor(index / columns) * rowPitch,
      size,
    };
  });
};
