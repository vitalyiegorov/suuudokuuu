import { relaxingSudokuPageMetadata } from "../../../product/metadata/relaxing-sudoku-page.metadata.ts";
import { RelaxingSudokuPage } from "../../../product/screen/relaxing-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(relaxingSudokuPageMetadata);

export default RelaxingSudokuPage;
