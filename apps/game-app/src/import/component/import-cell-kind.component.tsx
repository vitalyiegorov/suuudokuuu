import { isDefined, isNotEmptyArray } from "@rnw-community/shared";

import { ImportEntryKind } from "./import-entry-kind.component.tsx";
import { ImportLegend } from "./import-legend.component.tsx";

import type { ImportReviewStateInterface } from "../interface/import-review-state.interface.ts";

const digitPattern = /[1-9]/u;

interface Props {
  readonly puzzleString: string;
  readonly review: ImportReviewStateInterface;
  readonly onToggle: () => void;
  readonly width: number;
}

export const ImportCellKind = ({ puzzleString, review, onToggle, width }: Props) => {
  const { entryString, scannedCellIndexes, selectedCellIndex } = review;

  if (!isNotEmptyArray(scannedCellIndexes)) {
    return null;
  }

  const isEntry =
    isDefined(selectedCellIndex) && digitPattern.test(entryString.charAt(selectedCellIndex));
  const isScannedDigit =
    isDefined(selectedCellIndex) &&
    scannedCellIndexes.includes(selectedCellIndex) &&
    (isEntry || digitPattern.test(puzzleString.charAt(selectedCellIndex)));

  return isScannedDigit ? (
    <ImportEntryKind isEntry={isEntry} onToggle={onToggle} width={width} />
  ) : (
    <ImportLegend puzzleString={puzzleString} review={review} />
  );
};
