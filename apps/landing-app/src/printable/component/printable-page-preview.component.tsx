import { isDefined } from "@rnw-community/shared";

import { PRINTABLE_PAGE } from "../constant/printable-page.constant.ts";
import { computePrintableGridPlacements } from "../util/compute-printable-grid-placements.util.ts";

import { PrintablePreviewGrid } from "./printable-preview-grid.component.tsx";

import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

const TITLE_BASELINE = PRINTABLE_PAGE.HEIGHT - PRINTABLE_PAGE.HEADER_BASELINE;

interface Props {
  readonly isRightToLeft: boolean;
  readonly layout: PrintableLayoutType;
  readonly puzzles: readonly string[];
  readonly title: string;
}

export const PrintablePagePreview = ({ isRightToLeft, layout, puzzles, title }: Props) => {
  const direction = isRightToLeft ? "rtl" : "ltr";
  const titleX = isRightToLeft
    ? PRINTABLE_PAGE.WIDTH - PRINTABLE_PAGE.MARGIN
    : PRINTABLE_PAGE.MARGIN;
  const pagePuzzles = computePrintableGridPlacements(layout, isRightToLeft).flatMap(
    (placement, index) => {
      const puzzle = puzzles[index];

      return isDefined(puzzle) ? [{ number: index + 1, placement, puzzle }] : [];
    },
  );

  return (
    <svg
      aria-hidden="true"
      className="book-picker__page"
      direction={direction}
      viewBox={`0 0 ${PRINTABLE_PAGE.WIDTH} ${PRINTABLE_PAGE.HEIGHT}`}
    >
      <text className="book-picker__title" x={titleX} y={TITLE_BASELINE}>
        {title}
      </text>
      {pagePuzzles.map(({ number, placement, puzzle }) => (
        <PrintablePreviewGrid
          isRightToLeft={isRightToLeft}
          key={number}
          number={number}
          placement={placement}
          puzzle={puzzle}
        />
      ))}
    </svg>
  );
};
