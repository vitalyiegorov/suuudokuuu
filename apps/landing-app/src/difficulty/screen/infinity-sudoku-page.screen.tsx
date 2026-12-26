import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { INFINITY_CORPUS_MINIMUM_RATING, infinityCorpusSize } from '@suuudokuuu/hell-corpus';
import { SE_RATING_CEILING } from '@suuudokuuu/rating';
import { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import Link from 'next/link';

import { aiEscargotPageMetadata } from '../../famous-puzzle/metadata/ai-escargot-page.metadata.ts';
import { everestPageMetadata } from '../../famous-puzzle/metadata/everest-page.metadata.ts';
import { goldenNuggetPageMetadata } from '../../famous-puzzle/metadata/golden-nugget-page.metadata.ts';
import { hardestSudokuPuzzlesPageMetadata } from '../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts';
import { kolkPageMetadata } from '../../famous-puzzle/metadata/kolk-page.metadata.ts';
import { platinumBlondePageMetadata } from '../../famous-puzzle/metadata/platinum-blonde-page.metadata.ts';
import { silverPlatePageMetadata } from '../../famous-puzzle/metadata/silver-plate-page.metadata.ts';
import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { printableInfinitySudokuPageMetadata } from '../../printable/metadata/printable-infinity-sudoku-page.metadata.ts';
import { StoreBadges } from '../../product/component/store-badges.component.tsx';
import { StoreBadgeCampaignEnum } from '../../product/enum/store-badge-campaign.enum.ts';
import { buildChatPlayLabels } from '../../product/util/build-chat-play-labels.util.ts';
import { PuzzleBoard } from '../../puzzle/component/puzzle-board.component.tsx';
import { sudokuDifficultyRatingPageMetadata } from '../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { formatSeRatingRange } from '../../rating/util/format-se-rating-range.util.ts';
import { getTierTechniqueReport } from '../../rating/util/get-tier-technique-report.util.ts';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { TechniqueLink } from '../../technique/component/technique-link.component.tsx';
import { TechniqueSummary } from '../../technique/component/technique-summary.component.tsx';
import { techniquesPageMetadata } from '../../technique/metadata/techniques-page.metadata.ts';
import { DifficultyBoard } from '../component/difficulty-board.component.tsx';
import { DifficultyNavigation } from '../component/difficulty-navigation.component.tsx';
import { INFINITY_HIGHEST_RATING } from '../constant/infinity-highest-rating.constant.ts';
import { INFINITY_LOWEST_RATING } from '../constant/infinity-lowest-rating.constant.ts';
import { INFINITY_MAXIMUM_GIVEN_COUNT } from '../constant/infinity-maximum-given-count.constant.ts';
import { INFINITY_MINIMUM_GIVEN_COUNT } from '../constant/infinity-minimum-given-count.constant.ts';
import { hellSudokuPageMetadata } from '../metadata/hell-sudoku-page.metadata.ts';
import { infinitySudokuPageMetadata } from '../metadata/infinity-sudoku-page.metadata.ts';
import { sudokuDifficultiesPageMetadata } from '../metadata/sudoku-difficulties-page.metadata.ts';
import { buildDifficultyPlayUrl } from '../util/build-difficulty-play-url.util.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const EVEREST_GIVENS = '800000000003600000070090200050007000000045700000100030001000068008500010090000400';

const lowestRatingLabel = INFINITY_LOWEST_RATING.toFixed(1);
const highestRatingLabel = INFINITY_HIGHEST_RATING.toFixed(1);
const minimumRatingLabel = INFINITY_CORPUS_MINIMUM_RATING.toFixed(1);

export const InfinitySudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { i18n } = useLingui();
    const hellReport = getTierTechniqueReport(DifficultyEnum.Hell);
    const { sampleSize } = hellReport;
    const hellSeRatingRange = formatSeRatingRange(hellReport);
    const additionalPuzzleCount = infinityCorpusSize - 4;

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Sudoku difficulties</Trans>, path: buildLocalizedPagePath(sudokuDifficultiesPageMetadata) },
        { label: <Trans>Infinity</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>What is Infinity sudoku?</Trans>,
            answer: (
                <Trans>
                    Suuudokuuu’s hardest tier: {infinityCorpusSize} of the hardest sudoku puzzles ever published, each with a published SE
                    rating of {minimumRatingLabel} or more, playable for free with no ads.
                </Trans>
            )
        },
        {
            question: <Trans>Can I play AI Escargot and Everest here?</Trans>,
            answer: (
                <Trans>
                    Yes. Both are in the Infinity set, along with Platinum Blonde and Golden Nugget. Each game reshuffles digits, rows and
                    columns, so the grid looks different every time while the puzzle stays the same.
                </Trans>
            )
        },
        {
            question: <Trans>Is Infinity harder than Hell?</Trans>,
            answer: (
                <Trans>
                    Yes. Our sample measures Hell at SE {hellSeRatingRange}, and every Infinity puzzle carries a published rating between{' '}
                    {lowestRatingLabel} and {highestRatingLabel}. Hell boards still yield to our technique ladder; Infinity boards do not.
                </Trans>
            )
        },
        {
            question: <Trans>Do Infinity puzzles have a unique solution?</Trans>,
            answer: (
                <Trans>
                    Yes. Every grid is checked by a Dancing Links exact-cover solver and a bitmask solver before it ships, and each has
                    exactly one solution.
                </Trans>
            )
        }
    ];

    return (
        <main>
            <ArticleSchema metadata={infinitySudokuPageMetadata} />
            <PageHeader metadata={infinitySudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <DifficultyBoard chatPlayLabels={buildChatPlayLabels(i18n)} difficulty={DifficultyEnum.Infinity}>
                <Trans>An Infinity record puzzle from the same curated set the app uses, reshuffled. Play it right here.</Trans>
            </DifficultyBoard>
            <p>
                <Trans>
                    Infinity is Suuudokuuu’s tier beyond Hell: a curated set of the hardest sudoku puzzles ever published, the record grids
                    the solving community still argues about, ready to play for free. Every Infinity board is a known puzzle with a
                    published Sudoku Explainer (SE) rating of at least {minimumRatingLabel} — Arto Inkala’s Everest, Platinum Blonde, AI
                    Escargot, Golden Nugget and {additionalPuzzleCount} more — checked for a single solution before it ships. These are the
                    puzzles our <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>hardest sudoku puzzles</Link> guide
                    describes; Infinity is where you play them.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>
                            {infinityCorpusSize} record puzzles with {INFINITY_MINIMUM_GIVEN_COUNT} to {INFINITY_MAXIMUM_GIVEN_COUNT} clues,
                            published at SE {lowestRatingLabel} to {highestRatingLabel}.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            Includes Everest (SE 11.9), Platinum Blonde (SE 10.9) and{' '}
                            <Link href={buildLocalizedPagePath(aiEscargotPageMetadata)}>AI Escargot</Link> (SE 10.6).
                        </Trans>
                    </li>
                    <li>
                        <Trans>Every board is checked for exactly one solution by two independent solving algorithms.</Trans>
                    </li>
                    <li>
                        <Trans>Each game reshuffles the grid, so a familiar record puzzle never looks the same twice.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <a className="hero__cta" href={buildDifficultyPlayUrl(DifficultyEnum.Infinity)}>
                <Trans>Play Infinity Sudoku now</Trans>
            </a>
            <h2>
                <Trans>What makes a puzzle Infinity</Trans>
            </h2>
            <p>
                <Trans>
                    The other tiers are defined by the techniques they require. Infinity is defined by reputation, measured: a puzzle
                    qualifies only if independent raters have published an SE rating of {minimumRatingLabel} or higher for it. Most of the{' '}
                    {infinityCorpusSize} come from a 2011 snapshot of the hardest-puzzle database the sudoku-solving community maintains;
                    the rest are the named classics, taken from the forum threads and publications where they first appeared. Before the set
                    is packed into the app, a Dancing Links exact-cover solver and a bitmask solver both confirm that every grid has exactly
                    one solution.
                </Trans>
            </p>
            <p>
                <Trans>
                    When you start an Infinity game, the app picks one of those puzzles and disguises it. It relabels the digits, shuffles
                    rows within their bands, columns within their stacks and the bands and stacks themselves, and sometimes mirrors the grid
                    across its diagonal. None of that changes the logic or the rating, so the Everest you play is still Everest, it just
                    does not look like the picture below.
                </Trans>
            </p>
            <PuzzleBoard givens={EVEREST_GIVENS}>
                <Trans>Arto Inkala’s Everest (2012), 21 givens, published at SE 11.9.</Trans>
            </PuzzleBoard>
            <h2>
                <Trans>How hard is it, honestly</Trans>
            </h2>
            <p>
                <Trans>
                    Harder than anything else in the app, by a wide margin. Our sample of {sampleSize}{' '}
                    <Link href={buildLocalizedPagePath(hellSudokuPageMetadata)}>Hell</Link> boards measures SE {hellSeRatingRange}; Infinity
                    starts at {lowestRatingLabel}. The Infinity ratings are not our own measurements. Suuudokuuu’s rater prices the SE
                    ladder only as far as forcing chains and nets and reports {SE_RATING_CEILING} with a ceiling flag above that, so for
                    these puzzles we quote the figures independent raters publish, as the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>difficulty rating guide</Link> explains.
                </Trans>
            </p>
            <p>
                <Trans>
                    Our technique engine agrees that these boards sit past its reach. It knows every pattern on the{' '}
                    <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>technique index</Link>, up to the{' '}
                    <TechniqueLink technique={SolutionTechniqueEnum.NishioForcingChain} /> and the{' '}
                    <TechniqueLink technique={SolutionTechniqueEnum.RegionForcingChain} />, and it still cannot finish a single Infinity
                    puzzle on its own. That does not mean they need guessing; it means they need longer forcing nets than the engine
                    implements. Hints are off by default on Nightmare, Hell and Infinity, and a setting turns them back on if you want the
                    engine’s help for as far as it goes.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Want the record puzzles on paper? Download the{' '}
                    <Link href={buildLocalizedPagePath(printableInfinitySudokuPageMetadata)}>printable Infinity sudoku PDF</Link>. Not ready
                    for them yet? Step back to <Link href={buildLocalizedPagePath(hellSudokuPageMetadata)}>Hell Sudoku</Link>, where every
                    board needs a forcing chain but stays within reach of our technique ladder. Read the stories behind Everest and AI
                    Escargot on the <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>hardest sudoku puzzles</Link>{' '}
                    page, compare every tier on the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultiesPageMetadata)}>Sudoku difficulty levels</Link> hub, or head{' '}
                    <Link href={buildLocalizedPagePath(homePageMetadata)}>home</Link>.
                </Trans>
            </p>
            <p>
                <Trans>
                    The best-known Infinity grids have pages of their own, each playable, printable and solved step by step by the engine:{' '}
                    <Link href={buildLocalizedPagePath(aiEscargotPageMetadata)}>AI Escargot</Link>,{' '}
                    <Link href={buildLocalizedPagePath(goldenNuggetPageMetadata)}>Golden Nugget</Link>,{' '}
                    <Link href={buildLocalizedPagePath(platinumBlondePageMetadata)}>Platinum Blonde</Link>,{' '}
                    <Link href={buildLocalizedPagePath(everestPageMetadata)}>Everest</Link>,{' '}
                    <Link href={buildLocalizedPagePath(kolkPageMetadata)}>Kolk</Link> and{' '}
                    <Link href={buildLocalizedPagePath(silverPlatePageMetadata)}>Silver Plate</Link>.
                </Trans>
            </p>
            <StoreBadges campaign={StoreBadgeCampaignEnum.DIFFICULTY} />
            <FaqPage heading={<Trans>Infinity Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation previous={hellSudokuPageMetadata} />
        </main>
    );
};
