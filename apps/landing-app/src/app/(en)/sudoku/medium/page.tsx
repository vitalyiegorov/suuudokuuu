import { mediumSudokuPageMetadata } from "../../../../difficulty/metadata/medium-sudoku-page.metadata.ts";
import { MediumSudokuPage } from "../../../../difficulty/screen/medium-sudoku-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(mediumSudokuPageMetadata);

const EnglishMediumSudokuPage = () => <MediumSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishMediumSudokuPage;
