import { Plural, Trans } from "@lingui/react/macro";
import { SE_RATING_CEILING } from "@suuudokuuu/rating";
import Link from "next/link";

import { aiEscargotPageMetadata } from "../../famous-puzzle/metadata/ai-escargot-page.metadata.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { TechniqueSummary } from "../../technique/component/technique-summary.component.tsx";
import { RATING_SAMPLE_SIZE } from "../constant/rating-sample-size.constant.ts";
import { RATING_SAMPLE_TOTAL } from "../constant/rating-sample-total.constant.ts";

export const SudokuDifficultyRatingSummary = () => (
  <TechniqueSummary>
    <ul>
      <li>
        <Trans>
          SE scores the hardest technique a puzzle forces on you, measured over the cheapest path to
          the solution.
        </Trans>
      </li>
      <li>
        <Trans>
          Published technique costs: hidden single 1.5, X-Wing 3.2, swordfish 3.8, forcing chains
          7.0 and up.
        </Trans>
      </li>
      <li>
        <Trans>
          Record-puzzle landmarks are figures their publishers and the sudoku-solving community
          report, not our own measurement:{" "}
          <Link href={buildLocalizedPagePath(aiEscargotPageMetadata)}>AI Escargot</Link> near SE
          10.5, Platinum Blonde near SE 10.6, Arto Inkala’s Everest near SE 10.7.
        </Trans>
      </li>
      <li>
        <Trans>
          Suuudokuuu rates every puzzle it creates. Our source-available rating package scores a
          board the moment it is generated, and reports {SE_RATING_CEILING} with a ceiling flag
          rather than guessing when a board runs past what it can price.
        </Trans>
      </li>
      <li>
        <Trans>
          Each of our five generated tiers guarantees a required-technique band: the board must
          resist the tier below and must fall to its own ladder, or it is discarded and regenerated.
        </Trans>
      </li>
      <li>
        <Plural
          value={RATING_SAMPLE_TOTAL}
          one={
            <Trans>
              Every number in the tables below is produced at build time by running our
              source-available technique detectors over a fixed sample of # puzzle,{" "}
              {RATING_SAMPLE_SIZE} per tier.
            </Trans>
          }
          other={
            <Trans>
              Every number in the tables below is produced at build time by running our
              source-available technique detectors over a fixed sample of # puzzles,{" "}
              {RATING_SAMPLE_SIZE} per tier.
            </Trans>
          }
        />
      </li>
    </ul>
  </TechniqueSummary>
);
