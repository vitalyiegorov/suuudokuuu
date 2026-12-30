import { Trans } from "@lingui/react/macro";

import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { ArticleSchema } from "../../seo/component/article-schema.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { localizePageMetadata } from "../../seo/util/localize-page-metadata.util.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";
import type { SourceInterface } from "../../seo/interface/source.interface.ts";

interface Props {
  readonly metadata: PageMetadataInterface;
  readonly sources: readonly SourceInterface[];
}

export const FamousPuzzlePageHeader = ({ metadata, sources }: Props) => {
  const breadcrumbs = [
    { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
    {
      label: <Trans>Hardest sudoku puzzles</Trans>,
      path: buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata),
    },
    { label: localizePageMetadata(metadata, getActiveLocale()).title },
  ];

  return (
    <>
      <ArticleSchema metadata={metadata} sources={sources} />
      <PageHeader metadata={metadata} breadcrumbs={breadcrumbs} />
    </>
  );
};
