import { hellSudokuPageMetadata } from "../../../../difficulty/metadata/hell-sudoku-page.metadata.ts";
import { HellSudokuPage } from "../../../../difficulty/screen/hell-sudoku-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(hellSudokuPageMetadata);

const EnglishHellSudokuPage = () => <HellSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishHellSudokuPage;
