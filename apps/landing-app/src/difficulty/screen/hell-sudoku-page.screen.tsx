import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { HELL_CORPUS_MAXIMUM_GIVEN_COUNT, HELL_CORPUS_MINIMUM_GIVEN_COUNT, hellCorpusSize } from '@suuudokuuu/hell-corpus';
import Link from 'next/link';

import { homePageMetadata } from '../../home/metadata/home-page.metadata.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { howToPlayPageMetadata } from '../../lesson/metadata/how-to-play-page.metadata.ts';
import { printableHellSudokuPageMetadata } from '../../printable/metadata/printable-hell-sudoku-page.metadata.ts';
import { StoreBadges } from '../../product/component/store-badges.component.tsx';
import { StoreBadgeCampaignEnum } from '../../product/enum/store-badge-campaign.enum.ts';
import { buildChatPlayLabels } from '../../product/util/build-chat-play-labels.util.ts';
import { seventeenClueSudokuPageMetadata } from '../../rating/metadata/seventeen-clue-sudoku-page.metadata.ts';
import { sudokuCluesVsDifficultyPageMetadata } from '../../rating/metadata/sudoku-clues-vs-difficulty-page.metadata.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { formatSeRatingRange } from '../../rating/util/format-se-rating-range.util.ts';
import { getTierTechniqueReport } from '../../rating/util/get-tier-technique-report.util.ts';
import { ArticleSchema } from '../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../seo/component/page-header.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { TechniqueLink } from '../../technique/component/technique-link.component.tsx';
import { TechniqueSummary } from '../../technique/component/technique-summary.component.tsx';
import { aicPageMetadata } from '../../technique/metadata/aic-page.metadata.ts';
import { cellForcingChainPageMetadata } from '../../technique/metadata/cell-forcing-chain-page.metadata.ts';
import { nishioForcingChainPageMetadata } from '../../technique/metadata/nishio-forcing-chain-page.metadata.ts';
import { regionForcingChainPageMetadata } from '../../technique/metadata/region-forcing-chain-page.metadata.ts';
import { simpleColoringPageMetadata } from '../../technique/metadata/simple-coloring-page.metadata.ts';
import { techniquesPageMetadata } from '../../technique/metadata/techniques-page.metadata.ts';
import { xChainPageMetadata } from '../../technique/metadata/x-chain-page.metadata.ts';
import { xyChainPageMetadata } from '../../technique/metadata/xy-chain-page.metadata.ts';
import { DifficultyBoard } from '../component/difficulty-board.component.tsx';
import { DifficultyNavigation } from '../component/difficulty-navigation.component.tsx';
import { hellSudokuPageMetadata } from '../metadata/hell-sudoku-page.metadata.ts';
import { infinitySudokuPageMetadata } from '../metadata/infinity-sudoku-page.metadata.ts';
import { nightmareSudokuPageMetadata } from '../metadata/nightmare-sudoku-page.metadata.ts';
import { sudokuDifficultiesPageMetadata } from '../metadata/sudoku-difficulties-page.metadata.ts';
import { buildDifficultyPlayUrl } from '../util/build-difficulty-play-url.util.ts';
import { getDifficultyClueCount } from '../util/get-difficulty-clue-count.util.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

export const HellSudokuPage = ({ locale }: Props) => {
    activateLocale(locale);
    const { i18n } = useLingui();
    const hellReport = getTierTechniqueReport(DifficultyEnum.Hell);
    const nightmareReport = getTierTechniqueReport(DifficultyEnum.Nightmare);
    const { sampleSize } = hellReport;
    const hellSeRatingRange = formatSeRatingRange(hellReport);
    const nightmareSeRatingRange = formatSeRatingRange(nightmareReport);
    const nightmareClueCount = getDifficultyClueCount(DifficultyEnum.Nightmare);

    const breadcrumbs = [
        { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
        { label: <Trans>Sudoku difficulties</Trans>, path: buildLocalizedPagePath(sudokuDifficultiesPageMetadata) },
        { label: <Trans>Hell</Trans> }
    ];

    const faqEntries = [
        {
            question: <Trans>What techniques do I need for Hell level?</Trans>,
            answer: (
                <Trans>
                    A forcing chain, on every board, layered on top of the chains, coloring, fish, wings and subsets the earlier tiers
                    already require. X-Chain, XY-Chain, Simple Coloring and AIC will carry you far, but never all the way through; a{' '}
                    <Link href={buildLocalizedPagePath(nishioForcingChainPageMetadata)}>Nishio forcing chain</Link> is the usual way to
                    break the deadlock.
                </Trans>
            )
        },
        {
            question: <Trans>How many clues does a Hell sudoku have?</Trans>,
            answer: (
                <Trans>
                    Anywhere from {HELL_CORPUS_MINIMUM_GIVEN_COUNT} to {HELL_CORPUS_MAXIMUM_GIVEN_COUNT}. Hell does not use clue count to
                    choose its puzzles; a board qualifies by needing a forcing chain, whatever its number of givens.
                </Trans>
            )
        },
        {
            question: <Trans>Is Hell harder than Nightmare?</Trans>,
            answer: (
                <Trans>
                    Yes, by construction. Nightmare stops at AIC, and no Hell board can be solved with anything Nightmare allows. Our sample
                    measures Hell at SE {hellSeRatingRange} and Nightmare at SE {nightmareSeRatingRange}.
                </Trans>
            )
        },
        {
            question: <Trans>Why does Hell use a fixed puzzle corpus instead of generating puzzles?</Trans>,
            answer: (
                <Trans>
                    Boards that need a forcing chain are rare and expensive to search for on demand, so Suuudokuuu ships a bundled corpus
                    that has already been checked by a Dancing Links exact-cover solver and a bitmask solver, rated, and filtered to
                    forcing-chain boards before it is packed.
                </Trans>
            )
        }
    ];

    return (
        <main>
            <ArticleSchema metadata={hellSudokuPageMetadata} />
            <PageHeader metadata={hellSudokuPageMetadata} breadcrumbs={breadcrumbs} />
            <DifficultyBoard chatPlayLabels={buildChatPlayLabels(i18n)} difficulty={DifficultyEnum.Hell}>
                <Trans>A Hell board from the same verified corpus the app uses. Play it right here.</Trans>
            </DifficultyBoard>
            <p>
                <Trans>
                    Hell is Suuudokuuu’s hardest technique-graded tier — what most competitors call evil or extreme. A Hell board is defined
                    by the reasoning it demands, not by how few clues it starts with: no Hell board can be finished with any technique
                    Nightmare allows, so every one needs a forcing chain. Unlike the generated tiers, Hell is drawn from a bundled corpus of
                    published hard puzzles, verified by two independent solvers before it ships, and every board still solves on our
                    technique ladder without guessing. Expect to use every chain and coloring pattern first —{' '}
                    <Link href={buildLocalizedPagePath(xChainPageMetadata)}>X-Chain</Link>,{' '}
                    <Link href={buildLocalizedPagePath(xyChainPageMetadata)}>XY-Chain</Link>,{' '}
                    <Link href={buildLocalizedPagePath(simpleColoringPageMetadata)}>simple coloring</Link> and{' '}
                    <Link href={buildLocalizedPagePath(aicPageMetadata)}>AIC</Link> — before a forcing chain breaks the deadlock.
                </Trans>
            </p>
            <TechniqueSummary>
                <ul>
                    <li>
                        <Trans>
                            Every Hell board needs a forcing chain: none can be solved with the techniques Nightmare allows, up to AIC.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            {hellCorpusSize} verified puzzles with {HELL_CORPUS_MINIMUM_GIVEN_COUNT} to {HELL_CORPUS_MAXIMUM_GIVEN_COUNT}{' '}
                            clues, drawn from the tdoku 17-clue catalog and the magictour top1465 list rather than generated fresh.
                        </Trans>
                    </li>
                    <li>
                        <Trans>
                            Our sample of {sampleSize} Hell boards measures SE {hellSeRatingRange}.
                        </Trans>
                    </li>
                    <li>
                        <Trans>Hardness here comes from the technique each board requires, not from the clue count.</Trans>
                    </li>
                </ul>
            </TechniqueSummary>
            <a className="hero__cta" href={buildDifficultyPlayUrl(DifficultyEnum.Hell)}>
                <Trans>Play Hell Sudoku now</Trans>
            </a>
            <h2>
                <Trans>What makes a puzzle Hell</Trans>
            </h2>
            <p>
                <Trans>
                    A chain follows an alternating sequence of strong and weak links, starting from a candidate and working outward until it
                    proves an elimination or a placement no matter which branch turns out to be true. X-Chain works on a single digit;
                    XY-Chain follows a path of bivalue cells instead. Simple coloring assigns two alternating colours to a network of strong
                    links on one digit and clears any candidate that sees both colours, and AIC generalises the whole family, mixing digits
                    and cell types along one continuous chain. Hell starts where all of that runs out. A forcing chain assumes a candidate,
                    a cell’s possibilities or a house’s placements, follows every consequence, and keeps only what holds in every branch —
                    the <Link href={buildLocalizedPagePath(nishioForcingChainPageMetadata)}>Nishio</Link>,{' '}
                    <Link href={buildLocalizedPagePath(cellForcingChainPageMetadata)}>cell</Link> and{' '}
                    <Link href={buildLocalizedPagePath(regionForcingChainPageMetadata)}>region forcing chain</Link> pages walk through one
                    of each. A board makes the Hell corpus only if its hardest step on the rating-optimal path is a forcing chain, and only
                    if our ladder can still finish it, so no Hell board ever asks you to guess.
                </Trans>
            </p>
            <h2>
                <Trans>How hard is it, honestly</Trans>
            </h2>
            <p>
                <Trans>
                    Our sample of {sampleSize} Hell boards measures SE (Sudoku Explainer) {hellSeRatingRange}, with the{' '}
                    <TechniqueLink technique={hellReport.typicalHardestTechnique} /> as the most common hardest step and the{' '}
                    <TechniqueLink technique={hellReport.hardestTechniqueReached} /> as the hardest step anything in the sample reached. Be
                    careful not to read the clue count as the cause: the same sample puts{' '}
                    <Link href={buildLocalizedPagePath(nightmareSudokuPageMetadata)}>Nightmare</Link> at SE {nightmareSeRatingRange} with{' '}
                    {nightmareClueCount} clues, and some Hell boards start with more givens than that. This tier used to be built from
                    17-clue puzzles alone, and it rated no harder than Nightmare; selecting on the required technique instead is what
                    separates the two. Our{' '}
                    <Link href={buildLocalizedPagePath(sudokuCluesVsDifficultyPageMetadata)}>clues versus difficulty guide</Link> takes that
                    argument apart properly, and the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>rating guide</Link> publishes the per-tier
                    tables.
                </Trans>
            </p>
            <h2>
                <Trans>Where to go next</Trans>
            </h2>
            <p>
                <Trans>
                    Finished a Hell board and want more?{' '}
                    <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity Sudoku</Link> serves the record puzzles —
                    Everest, Platinum Blonde, AI Escargot — that sit past even our forcing chains. Not ready for chains yet? Step back to{' '}
                    <Link href={buildLocalizedPagePath(nightmareSudokuPageMetadata)}>Nightmare Sudoku</Link>, which asks for the same
                    reasoning with more of the grid already filled in. Prefer paper? Download the{' '}
                    <Link href={buildLocalizedPagePath(printableHellSudokuPageMetadata)}>printable Hell sudoku PDF</Link>. Browse the{' '}
                    <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>technique index</Link>, especially X-Chain, XY-Chain, Simple
                    Coloring and AIC, the <Link href={buildLocalizedPagePath(howToPlayPageMetadata)}>how to play guide</Link>, the{' '}
                    <Link href={buildLocalizedPagePath(seventeenClueSudokuPageMetadata)}>17-clue sudoku guide</Link>, every tier on the{' '}
                    <Link href={buildLocalizedPagePath(sudokuDifficultiesPageMetadata)}>Sudoku difficulty levels</Link> hub, or head{' '}
                    <Link href={buildLocalizedPagePath(homePageMetadata)}>home</Link>.
                </Trans>
            </p>
            <StoreBadges campaign={StoreBadgeCampaignEnum.DIFFICULTY} />
            <FaqPage heading={<Trans>Hell Sudoku FAQ</Trans>} entries={faqEntries} />
            <DifficultyNavigation next={infinitySudokuPageMetadata} previous={nightmareSudokuPageMetadata} />
        </main>
    );
};
