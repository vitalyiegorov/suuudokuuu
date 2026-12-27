import { accessibleSudokuPageMetadata } from "../../../product/metadata/accessible-sudoku-page.metadata.ts";
import { AccessibleSudokuPage } from "../../../product/screen/accessible-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(accessibleSudokuPageMetadata);

export default AccessibleSudokuPage;
