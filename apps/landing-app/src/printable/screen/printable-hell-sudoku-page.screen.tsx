import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { HELL_CORPUS_MAXIMUM_GIVEN_COUNT, HELL_CORPUS_MINIMUM_GIVEN_COUNT } from '@suuudokuuu/hell-corpus';
import Link from 'next/link';

import { DifficultyNavigation } from '../../difficulty/component/difficulty-navigation.component.tsx';
import { hellSudokuPageMetadata } from '../../difficulty/metadata/hell-sudoku-page.metadata.ts';
import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { PuzzleBoard } from '../../puzzle/component/puzzle-board.component.tsx';
import { seventeenClueSudokuPageMetadata } from '../../rating/metadata/seventeen-clue-sudoku-page.metadata.ts';
import { formatSeRatingRange } from '../../rating/util/format-se-rating-range.util.ts';
import { getTierTechniqueReport } from '../../rating/util/get-tier-technique-report.util.ts';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { TechniqueLink } from '../../technique/component/technique-link.component.tsx';
import { TechniqueSummary } from '../../technique/component/technique-summary.component.tsx';
import { PrintableDownloadCard } from '../component/printable-download-card.component.tsx';
import { PRINTABLE_BOOKLET_PAGE_COUNT } from '../constant/printable-booklet-page-count.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from '../constant/printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_PUZZLES } from '../constant/printable-booklet-puzzles.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from '../constant/printable-booklet-size.constant.ts';
import { printableHardSudokuPageMetadata } from '../metadata/printable-hard-sudoku-page.metadata.ts';
import { printableHellSudokuPageMetadata } from '../metadata/printable-hell-sudoku-page.metadata.ts';
import { printableInfinitySudokuPageMetadata } from '../metadata/printable-infinity-sudoku-page.metadata.ts';
import { printableNightmareSudokuPageMetadata } from '../metadata/printable-nightmare-sudoku-page.metadata.ts';
import { printableSudokuPageMetadata } from '../metadata/printable-sudoku-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const [PREVIEW_PUZZLE] = PRINTABLE_BOOKLET_PUZZLES[DifficultyEnum.Hell];
const hellReport = getTierTechniqueReport(DifficultyEnum.Hell);

export const PrintableHellSudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { t } = useLingui();
    const { sampleSize } = hellReport;
    const seRatingRange = formatSeRatingRange(hellReport);

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Printable sudoku</Trans>, path: buildLocalizedPagePath(printableSudokuPageMetadata) },
        { label: <Trans>Hell</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>Is the printable Hell sudoku PDF free?</Trans>,
            answer: <Trans>Yes, with no account and no watermark, and every puzzle’s solved grid is included at the back.</Trans>
        },
        {
            question: <Trans>Are these 17-clue puzzles?</Trans>,
            answer: (
                <Trans>
                    Not necessarily. Hell puzzles carry {HELL_CORPUS_MINIMUM_GIVEN_COUNT} to {HELL_CORPUS_MAXIMUM_GIVEN_COUNT} clues, drawn
                    from a bundled corpus checked by two independent solving algorithms and filtered to boards that need a forcing chain,
                    rather than generated fresh at print time.
                </Trans>
            )
        },
        {
            question: <Trans>Does a low clue count make these puzzles hard?</Trans>,
            answer: (
                <Trans>
                    No. Clue count and difficulty are separate facts — see the{' '}
                    <Link href={buildLocalizedPagePath(seventeenClueSudokuPageMetadata)}>17-clue sudoku guide</Link>. These puzzles are hard
                    because every one needs a forcing chain, not because of how many clues they start with.
                </Trans>
            )
        },
        {
            question: <Trans>How many puzzles are in the printable Hell sudoku PDF?</Trans>,
            answer: (
                <Trans>
                    {PRINTABLE_BOOKLET_SIZE} puzzles across {PRINTABLE_BOOKLET_PAGE_COUNT} pages, {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a
                    page, with the solved grids at the back.
                </Trans>
            )
        }
    ];

    return (
        <main>
            <ArticleSchema metadata={printableHellSudokuPageMetadata} />
            <PageHeader metadata={printableHellSudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <p>
                <Trans>
                    Every puzzle in this booklet needs a forcing chain: none can be finished with the techniques Nightmare allows, and each
                    is drawn from our bundled and independently verified Hell corpus rather than generated fresh. Our published sample of{' '}
                    {sampleSize} boards measures the tier at SE {seRatingRange}, with the{' '}
                    <TechniqueLink technique={hellReport.typicalHardestTechnique} /> as the most common hardest step. See the{' '}
                    <Link href={buildLocalizedPagePath(seventeenClueSudokuPageMetadata)}>17-clue guide</Link> for why the clue count is not
                    what makes them hard.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>
                            Every puzzle needs a forcing chain, drawn from a bundled and independently verified corpus of boards with{' '}
                            {HELL_CORPUS_MINIMUM_GIVEN_COUNT} to {HELL_CORPUS_MAXIMUM_GIVEN_COUNT} clues.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            {PRINTABLE_BOOKLET_SIZE} puzzles, printed {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page, with a full solution
                            key.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            Our sample of {sampleSize} Hell boards measures SE {seRatingRange}, with the{' '}
                            <TechniqueLink technique={hellReport.typicalHardestTechnique} /> as the most common hardest step.
                        </Trans>
                    </li>
                    <li>
                        <Trans>Hardness here comes from the technique each board requires, not from the clue count.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <PuzzleBoard givens={PREVIEW_PUZZLE}>
                <Trans>Puzzle 1 from the Hell booklet, one of {PRINTABLE_BOOKLET_SIZE} in the PDF.</Trans>
            </PuzzleBoard>
            <PrintableDownloadCard fileName="hell.pdf" title={t`Hell Sudoku`}>
                <li>
                    <Trans>{PRINTABLE_BOOKLET_SIZE} puzzles</Trans>
                </li>
                <li>
                    <Trans>{PRINTABLE_BOOKLET_PAGE_COUNT} pages</Trans>
                </li>
                <li>
                    <Trans>Solutions included on the last pages</Trans>
                </li>
            </PrintableDownloadCard>
            <h2>
                <Trans>What is inside the booklet</Trans>
            </h2>
            <p>
                <Trans>
                    Some of these grids start with as few as {HELL_CORPUS_MINIMUM_GIVEN_COUNT} givens and look almost empty at first glance
                    — the {PRINTABLE_BOOKLET_SIZE} puzzles print {PRINTABLE_BOOKLET_PUZZLES_PER_PAGE} to a page with generous cell size
                    specifically so there is room to track candidates by hand across a long chain. The final pages hold the completed grids,
                    which is close to essential at this tier: verifying a chain of eliminations by eye is slow, and a printed key lets you
                    confirm the end state without re-deriving the whole path.
                </Trans>
            </p>
            <h2>
                <Trans>How the puzzles are verified</Trans>
            </h2>
            <p>
                <Trans>
                    Every puzzle in this booklet comes from a bundled corpus that Suuudokuuu checks with two independent solving algorithms
                    — a Dancing Links exact-cover solver and a typed-array bitmask solver — before it ships, so each grid is confirmed to
                    have exactly one solution. The corpus draws from the tdoku project’s 17-clue catalog and the magictour top1465
                    hard-puzzle list, and each puzzle is also solved logically and rated on the SE scale as the corpus is packed. Only
                    boards whose hardest step is a forcing chain survive; anything that falls to a chain, coloring or AIC is dropped,
                    because neither the clue count nor the source list alone would be enough to promise a Hell puzzle. Every survivor still
                    solves on our technique ladder without guessing, so every puzzle here is guaranteed solvable by logic before you ever
                    pick up a pencil.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Not ready for chains on paper yet? Step back to the{' '}
                    <Link href={buildLocalizedPagePath(printableNightmareSudokuPageMetadata)}>printable Nightmare sudoku booklet</Link> for
                    the same chain reasoning with more of the grid filled in, or to{' '}
                    <Link href={buildLocalizedPagePath(printableHardSudokuPageMetadata)}>printable Hard sudoku</Link> for fish and wings
                    without chain-length reasoning, or play Hell on a screen at the{' '}
                    <Link href={buildLocalizedPagePath(hellSudokuPageMetadata)}>Hell sudoku lander</Link>, where the same corpus powers
                    every puzzle. Ready for the record puzzles? The{' '}
                    <Link href={buildLocalizedPagePath(printableInfinitySudokuPageMetadata)}>printable Infinity sudoku booklet</Link> prints
                    Everest, AI Escargot and other record grids.
                </Trans>
            </p>
            <FaqPage heading={<Trans>Printable Hell Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation next={printableInfinitySudokuPageMetadata} previous={printableNightmareSudokuPageMetadata} />
        </main>
    );
};
