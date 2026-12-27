import type { ForcingOutcomeKindEnum } from "../enum/forcing-outcome-kind.enum.ts";
import type { CellInterface } from "@suuudokuuu/generator";

export type ForcingContradictionType =
  | { readonly kind: ForcingOutcomeKindEnum.EMPTY_CELL; readonly cell: CellInterface }
  | {
      readonly kind: ForcingOutcomeKindEnum.NO_POSITION;
      readonly unitCells: readonly CellInterface[];
      readonly value: number;
    }
  | {
      readonly kind: ForcingOutcomeKindEnum.ASSIGNMENT_CONFLICT;
      readonly cell: CellInterface;
      readonly value: number;
    };
