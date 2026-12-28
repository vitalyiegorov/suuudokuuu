import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import Link from "next/link";

import { DIFFICULTY_NAME_MESSAGES } from "../../difficulty/constant/difficulty-name-messages.constant.ts";
import { easySudokuPageMetadata } from "../../difficulty/metadata/easy-sudoku-page.metadata.ts";
import { hardSudokuPageMetadata } from "../../difficulty/metadata/hard-sudoku-page.metadata.ts";
import { hellSudokuPageMetadata } from "../../difficulty/metadata/hell-sudoku-page.metadata.ts";
import { mediumSudokuPageMetadata } from "../../difficulty/metadata/medium-sudoku-page.metadata.ts";
import { newbieSudokuPageMetadata } from "../../difficulty/metadata/newbie-sudoku-page.metadata.ts";
import { nightmareSudokuPageMetadata } from "../../difficulty/metadata/nightmare-sudoku-page.metadata.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { TechniqueLink } from "../../technique/component/technique-link.component.tsx";
import { formatSeRatingRange } from "../util/format-se-rating-range.util.ts";

import { TierBandRequirement } from "./tier-band-requirement.component.tsx";

import type { RatedDifficultyType } from "../../difficulty/type/rated-difficulty.type.ts";
import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";
import type { TierTechniqueReportInterface } from "../interface/tier-technique-report.interface.ts";

const TIER_PAGE_METADATA: Readonly<Record<RatedDifficultyType, PageMetadataInterface>> = {
  [DifficultyEnum.Newbie]: newbieSudokuPageMetadata,
  [DifficultyEnum.Easy]: easySudokuPageMetadata,
  [DifficultyEnum.Medium]: mediumSudokuPageMetadata,
  [DifficultyEnum.Hard]: hardSudokuPageMetadata,
  [DifficultyEnum.Nightmare]: nightmareSudokuPageMetadata,
  [DifficultyEnum.Hell]: hellSudokuPageMetadata,
};

interface Props {
  readonly report: TierTechniqueReportInterface;
}

export const TierLadderRow = ({ report }: Props) => {
  const { i18n } = useLingui();
  const { beyondLadderPuzzleCount, sampleSize, singlesOnlyPuzzleCount } = report;
  const clueCountText =
    report.highestClueCount > report.clueCount
      ? `${report.clueCount}–${report.highestClueCount}`
      : String(report.clueCount);

  return (
    <tr>
      <th scope="row">
        <Link href={buildLocalizedPagePath(TIER_PAGE_METADATA[report.difficulty])}>
          {i18n._(DIFFICULTY_NAME_MESSAGES[report.difficulty])}
        </Link>
      </th>
      <td>{clueCountText}</td>
      <td>
        <TierBandRequirement report={report} />
      </td>
      <td>{formatSeRatingRange(report)}</td>
      <td>
        <Trans>
          {singlesOnlyPuzzleCount} of {sampleSize}
        </Trans>
      </td>
      <td>
        <TechniqueLink technique={report.typicalHardestTechnique} />
      </td>
      <td>
        <TechniqueLink technique={report.hardestTechniqueReached} />
      </td>
      <td>
        <Trans>
          {beyondLadderPuzzleCount} of {sampleSize}
        </Trans>
      </td>
    </tr>
  );
};
