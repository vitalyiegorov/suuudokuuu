import type { HintRegionInterface } from "@suuudokuuu/field-core";

export const unitName = ({ kind, number }: HintRegionInterface): string =>
  `${kind.toLowerCase()} ${number}`;
