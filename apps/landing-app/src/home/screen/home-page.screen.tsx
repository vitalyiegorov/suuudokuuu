import { Trans, useLingui } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import Link from 'next/link';

import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { DifficultyLink } from '../../difficulty/component/difficulty-link.component.tsx';
import { PlayablePuzzleBoard } from '../../difficulty/component/playable-puzzle-board.component.tsx';
import { easySudokuPageMetadata } from '../../difficulty/metadata/easy-sudoku-page.metadata.ts';
import { hardSudokuPageMetadata } from '../../difficulty/metadata/hard-sudoku-page.metadata.ts';
import { hellSudokuPageMetadata } from '../../difficulty/metadata/hell-sudoku-page.metadata.ts';
import { infinitySudokuPageMetadata } from '../../difficulty/metadata/infinity-sudoku-page.metadata.ts';
import { mediumSudokuPageMetadata } from '../../difficulty/metadata/medium-sudoku-page.metadata.ts';
import { newbieSudokuPageMetadata } from '../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
import { nightmareSudokuPageMetadata } from '../../difficulty/metadata/nightmare-sudoku-page.metadata.ts';
import { sudokuDifficultiesPageMetadata } from '../../difficulty/metadata/sudoku-difficulties-page.metadata.ts';
import { hardestSudokuPuzzlesPageMetadata } from '../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts';
import { activateLocale } from '../../i18n/util/activate-locale.util.ts';
import { glossaryPageMetadata } from '../../lesson/metadata/glossary-page.metadata.ts';
import { howToPlayPageMetadata } from '../../lesson/metadata/how-to-play-page.metadata.ts';
import { ChatPlayButtons } from '../../product/component/chat-play-buttons.component.tsx';
import { whySuuudokuuuPageMetadata } from '../../product/metadata/why-suuudokuuu-page.metadata.ts';
import { buildChatPlayLabels } from '../../product/util/build-chat-play-labels.util.ts';
import { FaqPage } from '../../seo/component/faq-page.component.tsx';
import { SoftwareApplicationSchema } from '../../seo/component/software-application-schema.component.tsx';
import { WebSiteSchema } from '../../seo/component/web-site-schema.component.tsx';
import { buildLocalizedPagePath } from '../../seo/util/build-localized-page-path.util.ts';
import { localizePageMetadata } from '../../seo/util/localize-page-metadata.util.ts';
import { resolvePageHeadline } from '../../seo/util/resolve-page-headline.util.ts';
import { solverPageMetadata } from '../../solver/metadata/solver-page.metadata.ts';
import { HomeStory } from '../../story/component/home-story.component.tsx';
import { buildStoryData } from '../../story/util/build-story-data.util.ts';
import { readAt } from '../../story/util/read-at.util.ts';
import { fullHousePageMetadata } from '../../technique/metadata/full-house-page.metadata.ts';
import { hiddenSinglePageMetadata } from '../../technique/metadata/hidden-single-page.metadata.ts';
import { nakedSinglePageMetadata } from '../../technique/metadata/naked-single-page.metadata.ts';
import { techniquesPageMetadata } from '../../technique/metadata/techniques-page.metadata.ts';
import { LevelBoard } from '../component/level-board.component.tsx';
import { TechniqueTiles } from '../component/technique-tiles.component.tsx';
import { homePageMetadata } from '../metadata/home-page.metadata.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';

interface Props {
    locale: LocaleType;
}

const difficultyPages = [
    newbieSudokuPageMetadata,
    easySudokuPageMetadata,
    mediumSudokuPageMetadata,
    hardSudokuPageMetadata,
    nightmareSudokuPageMetadata,
    hellSudokuPageMetadata,
    infinitySudokuPageMetadata
];

export const HomePage = ({ locale }: Props) => {
    activateLocale(locale);
    const { i18n } = useLingui();
    const pageMetadata = localizePageMetadata(homePageMetadata, locale);
    const { levels, opening } = buildStoryData();
    const { digit, givens, solution, target } = opening;
    const puzzle = { solutionString: solution, sudokuString: `${givens.slice(0, target)}${digit}${givens.slice(target + 1)}` };

    const appFeatures = [
        <Trans key="difficulty">
            <strong>Seven difficulty levels</strong> from Newbie through Hell to Infinity, the top tier serving record puzzles such as
            Everest and AI Escargot
        </Trans>,
        <Trans key="hints">
            <strong>Technique-aware hints</strong> that name the exact solving pattern, not just the next digit
        </Trans>,
        <Trans key="unique-solution">
            <strong>Every puzzle guaranteed</strong> to have exactly one solution, and every tier below Infinity solvable without guessing
        </Trans>,
        <Trans key="privacy">
            <strong>No ads, no account and no tracking</strong> inside the game, on the web or in the app
        </Trans>,
        <Trans key="offline">
            <strong>Works fully offline</strong> once installed on iOS or Android
        </Trans>,
        <Trans key="sharing">
            <strong>Shareable puzzle links and move-by-move replays</strong> of your recent games, the last 20 per difficulty
        </Trans>
    ];

    const faqEntries = [
        {
            question: <Trans>Is {SITE_NAME} free?</Trans>,
            answer: (
                <Trans>
                    Yes. {SITE_NAME} is free and source-available, with no in-app purchases, subscriptions or paywalled difficulty levels.
                </Trans>
            )
        },
        {
            question: <Trans>Does {SITE_NAME} have ads?</Trans>,
            answer: (
                <Trans>
                    No. There are no ads anywhere and no tracking inside the game; this website uses only cookieless, anonymous page
                    analytics.
                </Trans>
            )
        },
        {
            question: <Trans>Does it work offline?</Trans>,
            answer: (
                <Trans>
                    Yes, in the iOS and Android apps. Once installed, {SITE_NAME} generates and solves puzzles entirely on your device, so
                    it plays the same with no connection.
                </Trans>
            )
        },
        {
            question: <Trans>What difficulty levels exist?</Trans>,
            answer: (
                <Trans>
                    Seven: Newbie, Easy, Medium, Hard, Nightmare, Hell and Infinity. Hell puzzles come from a bundled, verified corpus of
                    boards that each need a forcing chain, beyond anything Nightmare asks for, and{' '}
                    <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity</Link> serves record puzzles such as Everest
                    and AI Escargot.
                </Trans>
            )
        }
    ];

    return (
        <main className="home">
            <WebSiteSchema locale={locale} metadata={pageMetadata} />
            <HomeStory>
                <p className="hero__eyebrow">
                    <Trans>Free, source-available, no ads</Trans>
                </p>
                <h1>{resolvePageHeadline(pageMetadata)}</h1>
            </HomeStory>
            <div className="home__body">
                <section className="home__play">
                    <h2>
                        <Trans>Your turn</Trans>
                    </h2>
                    <PlayablePuzzleBoard difficulty={DifficultyEnum.Easy} puzzle={puzzle}>
                        <Trans>Your {digit} is already in. Play on right here, or pick any of seven difficulty levels in the app.</Trans>
                    </PlayablePuzzleBoard>
                    <div className="home__intro">
                        <p>
                            <Trans>
                                Free online sudoku means playing the classic 9×9 number puzzle in a browser or app with no purchase, install
                                limit or paywall, and {SITE_NAME} is a free, source-available implementation of it — seven difficulty levels
                                from Newbie to Infinity, technique-explaining guides, no ads and no tracking in the game. Solve in the
                                browser or install the app; your progress, streaks and stats stay on the device you play on. See{' '}
                                <Link href={buildLocalizedPagePath(whySuuudokuuuPageMetadata)}>why {SITE_NAME} is built this way</Link> for
                                the full, verifiable case.
                            </Trans>
                        </p>
                        <ChatPlayButtons difficulty={DifficultyEnum.Medium} labels={buildChatPlayLabels(i18n)} />
                    </div>
                </section>
                <section className="home__learn">
                    <h2>
                        <Trans>Learn to solve</Trans>
                    </h2>
                    <p>
                        <Trans>
                            Every technique {SITE_NAME} uses to generate hints is documented with a worked example board pulled straight
                            from the solving engine. Start with the{' '}
                            <Link href={buildLocalizedPagePath(techniquesPageMetadata)}>full technique index</Link>, or jump into one of the
                            first patterns most players learn.
                        </Trans>
                    </p>
                    <ul className="link-list">
                        <li>
                            <TechniqueTiles cells=".........852713496........." />
                            <Trans>
                                <Link href={buildLocalizedPagePath(fullHousePageMetadata)}>Full House</Link> — the simplest possible move,
                                filling the last empty cell in a unit.
                            </Trans>
                        </li>
                        <li>
                            <TechniqueTiles cells="71.......85.2.4.69..3......" />
                            <Trans>
                                <Link href={buildLocalizedPagePath(nakedSinglePageMetadata)}>Naked Single</Link> — a cell left with exactly
                                one candidate.
                            </Trans>
                        </li>
                        <li>
                            <TechniqueTiles cells="....5....852..............5" />
                            <Trans>
                                <Link href={buildLocalizedPagePath(hiddenSinglePageMetadata)}>Hidden Single</Link> — a digit that only fits
                                in one cell of a unit.
                            </Trans>
                        </li>
                    </ul>
                </section>
                <section className="home__reasons">
                    <h2>
                        <Trans>Why players stay</Trans>
                    </h2>
                    <SoftwareApplicationSchema
                        description={pageMetadata.metaDescription}
                        locale={locale}
                        name={SITE_NAME}
                        path={pageMetadata.path}
                        features={appFeatures}
                    />
                </section>
                <div className="home__pair">
                    <section className="home__card">
                        <h2>
                            <Trans>Stuck on a puzzle?</Trans>
                        </h2>
                        <p>
                            <Trans>
                                Type or paste the grid into the{' '}
                                <Link href={buildLocalizedPagePath(solverPageMetadata)}>step-by-step sudoku solver</Link> and it will name
                                every move — Hidden Single, Naked Pair, X-Wing — instead of just filling the board in. It checks that your
                                puzzle has exactly one solution first, and it runs entirely in your browser.
                            </Trans>
                        </p>
                    </section>
                    <section className="home__card">
                        <h2>
                            <Trans>New to Sudoku?</Trans>
                        </h2>
                        <p>
                            <Trans>
                                Read the <Link href={buildLocalizedPagePath(howToPlayPageMetadata)}>how to play guide</Link> for the three
                                rules and a walkthrough of your first moves, or look up any term in the{' '}
                                <Link href={buildLocalizedPagePath(glossaryPageMetadata)}>sudoku glossary</Link>, which defines every
                                technique and every piece of vocabulary the guides use.
                            </Trans>
                        </p>
                    </section>
                </div>
                <section className="home__levels">
                    <h2>
                        <Trans>Difficulty guides</Trans>
                    </h2>
                    <p>
                        <Trans>
                            Every tier from Newbie to Infinity now has its own guide, breaking down exactly what separates one level from
                            the next — clue counts, required techniques and an honest read on how hard each one really is. Start on the{' '}
                            <Link href={buildLocalizedPagePath(sudokuDifficultiesPageMetadata)}>Sudoku difficulty levels</Link> hub, or see
                            how it compares to the{' '}
                            <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>hardest puzzles</Link> ever published.
                        </Trans>
                    </p>
                    <ul className="link-list">
                        {difficultyPages.map((metadata, index) => (
                            <DifficultyLink key={metadata.path} metadata={metadata}>
                                <LevelBoard givens={readAt(levels, index)} />
                            </DifficultyLink>
                        ))}
                    </ul>
                </section>
                <FaqPage heading={<Trans>Frequently asked questions</Trans>} entries={faqEntries} />
            </div>
        </main>
    );
};
