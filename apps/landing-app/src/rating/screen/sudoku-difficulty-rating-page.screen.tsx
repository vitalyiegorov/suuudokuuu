import { Plural, Trans } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import { SE_RATING_CEILING } from "@suuudokuuu/rating";
import Link from "next/link";

import { SITE_PLAY_URL } from "../../@generic/constant/site-play-url.constant.ts";
import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { sudokuDifficultiesPageMetadata } from "../../difficulty/metadata/sudoku-difficulties-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { ArticleSchema } from "../../seo/component/article-schema.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { AUTHOR_PERSON_SCHEMA } from "../../seo/constant/author-person-schema.constant.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { solverPageMetadata } from "../../solver/metadata/solver-page.metadata.ts";
import { aicPageMetadata } from "../../technique/metadata/aic-page.metadata.ts";
import { hiddenSinglePageMetadata } from "../../technique/metadata/hidden-single-page.metadata.ts";
import { simpleColoringPageMetadata } from "../../technique/metadata/simple-coloring-page.metadata.ts";
import { swordfishPageMetadata } from "../../technique/metadata/swordfish-page.metadata.ts";
import { techniquesPageMetadata } from "../../technique/metadata/techniques-page.metadata.ts";
import { xChainPageMetadata } from "../../technique/metadata/x-chain-page.metadata.ts";
import { xWingPageMetadata } from "../../technique/metadata/x-wing-page.metadata.ts";
import { xyChainPageMetadata } from "../../technique/metadata/xy-chain-page.metadata.ts";
import { xyWingPageMetadata } from "../../technique/metadata/xy-wing-page.metadata.ts";
import { SudokuDifficultyRatingFaq } from "../component/sudoku-difficulty-rating-faq.component.tsx";
import { SudokuDifficultyRatingSummary } from "../component/sudoku-difficulty-rating-summary.component.tsx";
import { TechniqueFrequencyTable } from "../component/technique-frequency-table.component.tsx";
import { TierLadderTable } from "../component/tier-ladder-table.component.tsx";
import { RATING_SAMPLE_SIZE } from "../constant/rating-sample-size.constant.ts";
import { RATING_SAMPLE_TOTAL } from "../constant/rating-sample-total.constant.ts";
import { seventeenClueSudokuPageMetadata } from "../metadata/seventeen-clue-sudoku-page.metadata.ts";
import { sudokuCluesVsDifficultyPageMetadata } from "../metadata/sudoku-clues-vs-difficulty-page.metadata.ts";
import { sudokuDifficultyRatingPageMetadata } from "../metadata/sudoku-difficulty-rating-page.metadata.ts";
import { formatSeRatingRange } from "../util/format-se-rating-range.util.ts";
import { getTierTechniqueReport } from "../util/get-tier-technique-report.util.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

interface Props {
  locale: LocaleType;
}

export const SudokuDifficultyRatingPage = ({ locale }: Props) => {
  activateLocale(locale);

  const breadcrumbs = [
    { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
    { label: <Trans>Sudoku difficulty rating</Trans> },
  ];
  const newbieReport = getTierTechniqueReport(DifficultyEnum.Newbie);
  const mediumReport = getTierTechniqueReport(DifficultyEnum.Medium);
  const hardReport = getTierTechniqueReport(DifficultyEnum.Hard);
  const nightmareReport = getTierTechniqueReport(DifficultyEnum.Nightmare);
  const hellReport = getTierTechniqueReport(DifficultyEnum.Hell);
  const { clueCount: newbieClueCount } = newbieReport;
  const { clueCount: mediumClueCount } = mediumReport;
  const { clueCount: hardClueCount } = hardReport;
  const { clueCount: nightmareClueCount } = nightmareReport;
  const newbieToNightmareClueDrop = newbieClueCount - nightmareClueCount;
  const newbieRatingRange = formatSeRatingRange(newbieReport);
  const mediumRatingRange = formatSeRatingRange(mediumReport);
  const hardRatingRange = formatSeRatingRange(hardReport);
  const nightmareRatingRange = formatSeRatingRange(nightmareReport);
  const hellRatingRange = formatSeRatingRange(hellReport);
  const { beyondLadderPuzzleCount: hellBeyondLadderPuzzleCount, sampleSize: hellSampleSize } =
    hellReport;

  return (
    <main>
      <ArticleSchema author={AUTHOR_PERSON_SCHEMA} metadata={sudokuDifficultyRatingPageMetadata} />
      <PageHeader metadata={sudokuDifficultyRatingPageMetadata} breadcrumbs={breadcrumbs} />
      <p>
        <Trans>
          An SE rating is a sudoku difficulty score on the Sudoku Explainer scale — roughly 1.0 to
          12.0 — that grades a puzzle by the hardest human solving technique its cheapest logical
          solve path requires. It is a claim about reasoning depth, not about how many cells start
          blank, which is why two grids with identical clue counts can sit several points apart on
          the same scale.
        </Trans>
      </p>
      <SudokuDifficultyRatingSummary />
      <a className="hero__cta" href={SITE_PLAY_URL}>
        <Trans>Play Sudoku now</Trans>
      </a>
      <h2>
        <Trans>What an SE rating measures</Trans>
      </h2>
      <p>
        <Trans>
          Sudoku Explainer, the Java solver the scale is named after, solves a puzzle the way a
          disciplined human would: it tries the cheapest technique it knows, applies the one step
          that technique justifies, and starts over. Each technique carries a fixed cost, and the
          puzzle’s rating is the highest cost the solver had to pay anywhere along that path. A grid
          that never needs more than a{" "}
          <Link href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>hidden single</Link> is
          rated at the hidden-single cost no matter how many of them it takes. That
          single-worst-step rule is what makes SE a difficulty measure rather than a length measure
          — and it is the number behind almost every “world’s hardest sudoku” claim, including the
          puzzles on our{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page, where every landmark rating is attributed to its publisher or to the wider solving
          community rather than measured by our own rater.
        </Trans>
      </p>
      <h2>
        <Trans>The technique-to-rating ladder</Trans>
      </h2>
      <p>
        <Trans>
          The ladder runs from the techniques every beginner uses to the ones almost nobody applies
          unaided. Singles occupy the bottom, with the hidden single pinned at 1.5. Intersections
          and subsets — pointing pairs, box-line reductions, naked and hidden pairs — sit above the
          singles and below the fish patterns. Basic fish carry published values: an{" "}
          <Link href={buildLocalizedPagePath(xWingPageMetadata)}>X-Wing</Link> is 3.2 and a{" "}
          <Link href={buildLocalizedPagePath(swordfishPageMetadata)}>swordfish</Link> is 3.8. Above
          them sit the wings and chains —{" "}
          <Link href={buildLocalizedPagePath(xyWingPageMetadata)}>XY-Wing</Link>,{" "}
          <Link href={buildLocalizedPagePath(xChainPageMetadata)}>X-Chain</Link>,{" "}
          <Link href={buildLocalizedPagePath(xyChainPageMetadata)}>XY-Chain</Link>,{" "}
          <Link href={buildLocalizedPagePath(simpleColoringPageMetadata)}>simple coloring</Link> and{" "}
          <Link href={buildLocalizedPagePath(aicPageMetadata)}>AIC</Link> — and above those, forcing
          chains and nets, which start at 7.0 and carry every puzzle in the 8.0-and-up range. Our
          rating package implements that table directly, and it is honest about where it stops: a
          board whose cheapest solve path needs something the detectors cannot price comes back as{" "}
          {SE_RATING_CEILING} with a ceiling flag set, never as an invented number.
        </Trans>
      </p>
      <h2>
        <Trans>What a tier guarantees</Trans>
      </h2>
      <p>
        <Trans>
          A tier here is not a blank-cell target. It is a pair of technique ladders. A candidate
          board is solved twice: once with the ladder of the tier below it, which must fail, and
          once with its own ladder, which must succeed. Miss either test and the board is thrown
          away and a new one is generated. That is what the “guaranteed band” column below states,
          and it is why two adjacent tiers can sit one clue apart and still be different puzzles.
        </Trans>{" "}
        <Plural
          value={RATING_SAMPLE_SIZE}
          one={
            <Trans>
              The table solves # fixed puzzle from each of our six tiers with the full technique
              registry and records what each one actually demanded.
            </Trans>
          }
          other={
            <Trans>
              The table solves # fixed puzzles from each of our six tiers with the full technique
              registry and records what each one actually demanded.
            </Trans>
          }
        />
      </p>
      <TierLadderTable>
        <Plural
          value={RATING_SAMPLE_TOTAL}
          one={<Trans>Logical-solve results for # puzzle, {RATING_SAMPLE_SIZE} per tier.</Trans>}
          other={<Trans>Logical-solve results for # puzzles, {RATING_SAMPLE_SIZE} per tier.</Trans>}
        />{" "}
        <Trans>
          “Guaranteed band” is the tier contract the generator enforces. “SE range” is the measured
          spread of per-puzzle ratings in the sample. “Singles only” counts puzzles finished with
          full houses, naked singles and hidden singles alone. “Past our detectors” counts puzzles
          where our technique registry ran out of justified steps before the grid was full.
        </Trans>
      </TierLadderTable>
      <p>
        <Trans>
          Read the clue column and the band column against each other. Medium starts with{" "}
          {mediumClueCount} clues and Hard with {hardClueCount} — a difference of one given — yet no
          Medium board in the sample needs a fish or a wing and every Hard board does. Nightmare
          removes one more clue and moves an entire band, from wings to chains. Meanwhile Newbie
          hands you {newbieClueCount} clues and Nightmare {nightmareClueCount},{" "}
          {newbieToNightmareClueDrop} fewer, across a span that runs from SE {newbieRatingRange} to
          SE {nightmareRatingRange}. Clue count is not what separates these tiers; the technique
          contract is. The full argument lives in our{" "}
          <Link href={buildLocalizedPagePath(sudokuCluesVsDifficultyPageMetadata)}>
            clues versus difficulty guide
          </Link>
          .
        </Trans>
      </p>
      <h2>
        <Trans>Which techniques our tiers really require</Trans>
      </h2>
      <p>
        <Plural
          value={RATING_SAMPLE_SIZE}
          one={
            <Trans>
              The next table counts how many of the # sampled puzzle per tier required each
              technique at least once.
            </Trans>
          }
          other={
            <Trans>
              The next table counts how many of the # sampled puzzles per tier required each
              technique at least once.
            </Trans>
          }
        />{" "}
        <Trans>
          Because our solver always takes the cheapest available step, a technique appears here only
          when nothing simpler would move the grid.
        </Trans>
      </p>
      <TechniqueFrequencyTable>
        <Trans>
          Puzzles out of {RATING_SAMPLE_SIZE} per tier that required each technique at least once,
          generated from the same sample. Every row links to the worked example for that technique.
        </Trans>
      </TechniqueFrequencyTable>
      <h2>
        <Trans>How our six tiers map today</Trans>
      </h2>
      <p>
        <Trans>
          Newbie and Easy are the two singles tiers, and they are genuinely different puzzles even
          though they share an SE range: a Newbie board falls to full houses and naked singles, an
          Easy board provably does not and needs a{" "}
          <Link href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>hidden single</Link>. They
          overlap on the scale only because SE prices a hidden single at 1.5, below a naked single
          at 2.3. Medium is the intersections-and-subsets tier at SE {mediumRatingRange}, Hard the
          fish-and-wings tier at SE {hardRatingRange}, and Nightmare the chain tier at SE{" "}
          {nightmareRatingRange}, capped at AIC. Hell is drawn from a verified corpus rather than
          generated to a band, and it is selected by technique, not by{" "}
          <Link href={buildLocalizedPagePath(seventeenClueSudokuPageMetadata)}>clue count</Link>:
          every Hell board needs a forcing chain, so none of them can be finished with anything
          Nightmare allows. Our sample measures it at SE {hellRatingRange}.
        </Trans>
      </p>
      <p>
        <Trans>
          That is the honest answer to “how hard is expert sudoku, actually”: the ladder rung is the
          difficulty, and everything else — clue count included — is packaging. Browse the{" "}
          <Link href={buildLocalizedPagePath(sudokuDifficultiesPageMetadata)}>
            difficulty levels hub
          </Link>{" "}
          or the <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>technique index</Link>{" "}
          for the patterns themselves.
        </Trans>
      </p>
      <h2>
        <Trans>Where our rating stops</Trans>
      </h2>
      <p>
        <Trans>
          Our rater prices the SE ladder up to forcing chains and nets, and no further. A board
          whose cheapest path needs something past that comes back as exactly {SE_RATING_CEILING}{" "}
          with a ceiling flag rather than a fabricated 10 or 11 — so a rating of {SE_RATING_CEILING}{" "}
          on this site should be read as “{SE_RATING_CEILING} or above”, never as a precise score.
          That matters at the top of the scale: the record puzzles on our{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page are quoted at values independent raters publish, because our own engine would report
          them at the ceiling. The same goes for{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity</Link>, the tier
          that serves those record puzzles, which is why it quotes published ratings and sits
          outside the measured sample on this page. Nothing else we serve comes close: no board in
          the sample below reached the ceiling, and the “past our detectors” column is{" "}
          {hellBeyondLadderPuzzleCount} of {hellSampleSize} in every tier, so nothing on this page
          rests on a puzzle the registry could not finish. You can watch the same registry work step
          by step in the{" "}
          <Link href={buildLocalizedPagePath(solverPageMetadata)}>sudoku solver</Link>.
        </Trans>
      </p>
      <SudokuDifficultyRatingFaq />
    </main>
  );
};
