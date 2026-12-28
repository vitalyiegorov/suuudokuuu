import { Trans, useLingui } from "@lingui/react/macro";
import Link from "next/link";

import { DIFFICULTY_NAME_MESSAGES } from "../../difficulty/constant/difficulty-name-messages.constant.ts";
import { DIFFICULTY_PAGE_METADATA } from "../../difficulty/constant/difficulty-page-metadata.constant.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { TechniqueLink } from "../../technique/component/technique-link.component.tsx";
import { formatSeRatingRange } from "../util/format-se-rating-range.util.ts";

import { TierBandRequirement } from "./tier-band-requirement.component.tsx";

import type { TierTechniqueReportInterface } from "../interface/tier-technique-report.interface.ts";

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
        <Link href={buildLocalizedPagePath(DIFFICULTY_PAGE_METADATA[report.difficulty])}>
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
