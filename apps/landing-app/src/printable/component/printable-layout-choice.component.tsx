import { PRINTABLE_PAGE } from "../constant/printable-page.constant.ts";
import { computePrintableGridPlacements } from "../util/compute-printable-grid-placements.util.ts";

import type { PrintableLayoutOptionInterface } from "../interface/printable-layout-option.interface.ts";
import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

interface Props {
  readonly isSelected: boolean;
  readonly onSelect: (layout: PrintableLayoutType) => void;
  readonly option: PrintableLayoutOptionInterface;
}

export const PrintableLayoutChoice = ({ isSelected, onSelect, option }: Props) => {
  const handleChange = () => {
    onSelect(option.layout);
  };

  const cells = computePrintableGridPlacements(option.layout, false).map(({ size, top, x }) => ({
    size,
    x,
    y: PRINTABLE_PAGE.HEIGHT - top,
  }));

  return (
    <label className="book-picker__layout">
      <input
        checked={isSelected}
        name="printable-layout"
        onChange={handleChange}
        type="radio"
        value={option.layout}
      />
      <svg
        aria-hidden="true"
        className="book-picker__layout-icon"
        viewBox={`0 0 ${PRINTABLE_PAGE.WIDTH} ${PRINTABLE_PAGE.HEIGHT}`}
      >
        {cells.map(({ size, x, y }) => (
          <rect height={size} key={`${x}-${y}`} width={size} x={x} y={y} />
        ))}
      </svg>
      <span className="book-picker__layout-count">{option.layout}</span>
    </label>
  );
};
