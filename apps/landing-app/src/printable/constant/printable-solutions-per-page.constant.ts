import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

export const PRINTABLE_SOLUTIONS_PER_PAGE: Readonly<Record<PrintableLayoutType, number>> = {
  1: 4,
  2: 4,
  4: 12,
  6: 12,
};
