import type { PrintableLayoutType } from "../type/printable-layout.type.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";

export interface PrintablePdfLabelsInterface {
  readonly bookletNames: Readonly<Record<DifficultyEnum, string>>;
  readonly mixedBookName: string;
  readonly puzzlesHeading: string;
  readonly solutionsHeading: string;
  readonly puzzleLabel: string;
  readonly solutionLabel: string;
  readonly pageLabel: string;
  readonly layoutLines: Readonly<Record<PrintableLayoutType, string>>;
  readonly documentTitle: (bookletName: string) => string;
  readonly puzzleCountLine: (puzzleCount: number) => string;
}
