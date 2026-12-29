import { PRINTABLE_PAGE } from "../constant/printable-page.constant.ts";

import type { PrintableGridPlacementInterface } from "../interface/printable-grid-placement.interface.ts";

const GRID_LENGTH = 9;
const BOX_LENGTH = 3;
const DIGIT_SHARE = 0.62;
const DIGIT_BASELINE = 0.72;
const THICK_LINE_SHARE = 0.08;
const THIN_LINE_SHARE = 0.03;
const HALF_CELL = 0.5;
const NUMBER_FONT_SIZE = 14;
const NUMBER_GAP = 7;
const DigitPattern = /[1-9]/u;
const LINE_INDEXES = Array.from({ length: GRID_LENGTH + 1 }, (_, index) => index);

const buildLinePath = (indexes: readonly number[]): string =>
  indexes
    .map(
      (index) =>
        `m${index},0v${GRID_LENGTH}m-${index},-${GRID_LENGTH}m0,${index}h${GRID_LENGTH}m-${GRID_LENGTH},-${index}`,
    )
    .join("");

const THIN_LINES = buildLinePath(LINE_INDEXES.filter((index) => index % BOX_LENGTH !== 0));
const THICK_LINES = buildLinePath(LINE_INDEXES.filter((index) => index % BOX_LENGTH === 0));

interface Props {
  readonly isRightToLeft: boolean;
  readonly number: number;
  readonly placement: PrintableGridPlacementInterface;
  readonly puzzle: string;
}

export const PrintablePreviewGrid = ({
  isRightToLeft,
  number,
  placement: { size, top, x },
  puzzle,
}: Props) => {
  const givens = Array.from(puzzle, (digit, index) => ({ digit, index })).filter(({ digit }) =>
    DigitPattern.test(digit),
  );

  const scale = size / GRID_LENGTH;
  const numberFontSize = NUMBER_FONT_SIZE / scale;
  const numberAnchor = isRightToLeft ? "end" : "start";
  const numberX = isRightToLeft ? GRID_LENGTH : 0;
  const numberY = -NUMBER_GAP / scale;

  return (
    <g transform={`translate(${x} ${PRINTABLE_PAGE.HEIGHT - top}) scale(${scale})`}>
      <text
        className="book-picker__number"
        direction="ltr"
        fontSize={numberFontSize}
        textAnchor={numberAnchor}
        x={numberX}
        y={numberY}
      >
        {number}
      </text>
      <path className="book-picker__thin-lines" d={THIN_LINES} strokeWidth={THIN_LINE_SHARE} />
      <path
        className="book-picker__thick-lines"
        d={THICK_LINES}
        strokeLinecap="square"
        strokeWidth={THICK_LINE_SHARE}
      />
      <text
        className="book-picker__digits"
        fontSize={DIGIT_SHARE}
        textAnchor="middle"
        x={givens.map(({ index }) => (index % GRID_LENGTH) + HALF_CELL).join(" ")}
        y={givens.map(({ index }) => Math.floor(index / GRID_LENGTH) + DIGIT_BASELINE).join(" ")}
      >
        {givens.map(({ digit }) => digit).join("")}
      </text>
    </g>
  );
};
