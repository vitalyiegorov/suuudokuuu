import { existsSync } from "node:fs";
import { join } from "node:path";

import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { buildLocalePath } from "../../seo/util/build-locale-path.util.ts";
import { printableSudokuPageMetadata } from "../metadata/printable-sudoku-page.metadata.ts";

export const resolvePrintablePath = (fileName: string): string => {
  const localizedPath = `${buildLocalePath(getActiveLocale(), printableSudokuPageMetadata.path)}/${fileName}`;

  return existsSync(join(process.cwd(), "public", localizedPath))
    ? localizedPath
    : `${printableSudokuPageMetadata.path}/${fileName}`;
};
