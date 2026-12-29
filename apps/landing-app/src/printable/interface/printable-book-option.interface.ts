import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

export interface PrintableBookOptionInterface {
  readonly fileName: string;
  readonly label: string;
  readonly title: string;
  readonly previewPuzzles: readonly string[];
  readonly files: Readonly<Record<PrintableLayoutType, string>>;
}
