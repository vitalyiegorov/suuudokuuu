import { infinitySudokuPageMetadata } from "../../../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { InfinitySudokuPage } from "../../../../difficulty/screen/infinity-sudoku-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(infinitySudokuPageMetadata);

const EnglishInfinitySudokuPage = () => <InfinitySudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishInfinitySudokuPage;
