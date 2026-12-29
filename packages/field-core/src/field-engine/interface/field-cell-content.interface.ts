import type { CellInterface, CellMarkEnum } from "@suuudokuuu/generator";

export interface FieldCellContentInterface {
  readonly candidates: readonly number[];
  readonly cell: CellInterface;
  readonly eliminatedCandidates: readonly number[];
  readonly isActive: boolean;
  readonly isEmpty: boolean;
  readonly isWrong: boolean;
  readonly mark?: CellMarkEnum;
}
