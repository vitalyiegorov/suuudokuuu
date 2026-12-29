import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

export interface PrintableLayoutOptionInterface {
  readonly layout: PrintableLayoutType;
  readonly pageCountLabel: string;
}
