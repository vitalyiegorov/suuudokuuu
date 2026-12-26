import Link from 'next/link';

import { SITE_NAME } from '../../../@generic/constant/site-name.constant.ts';
import { newbieSudokuPageMetadata } from '../../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
import { homePageMetadata } from '../../../home/metadata/home-page.metadata.ts';
import { OpenInApp } from '../../../product/component/open-in-app.component.tsx';
import { accessibleSudokuPageMetadata } from '../../../product/metadata/accessible-sudoku-page.metadata.ts';
import { relaxingSudokuPageMetadata } from '../../../product/metadata/relaxing-sudoku-page.metadata.ts';
import { sudokuForSeniorsPageMetadata } from '../../../product/metadata/sudoku-for-seniors-page.metadata.ts';
import { whySuuudokuuuPageMetadata } from '../../../product/metadata/why-suuudokuuu-page.metadata.ts';
import { ArticleSchema } from '../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { TechniqueSummary } from '../../../technique/component/technique-summary.component.tsx';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(relaxingSudokuPageMetadata);

const BREADCRUMBS = [{ label: 'Home', path: homePageMetadata.path }, { label: 'Relaxing sudoku' }];

const FAQ_ENTRIES = [
    {
        question: 'How do I turn off the mistake limit?',
        answer: 'Choose Relaxed as the mistake setting on the Home screen before you start a puzzle. The limit is set per game.'
    },
    {
        question: 'Can I play without a timer or a score?',
        answer: 'Yes. Turn the Timer switch off and turn Calm play on in Settings. Calm play hides the score and finishes with a calm summary.'
    },
    {
        question: 'Does it work offline?',
        answer: 'Yes, in the iOS and Android apps. Puzzles are generated on your device and your progress is stored there too.'
    }
];

const RelaxingSudokuPage = () => (
    <main>
        <ArticleSchema metadata={relaxingSudokuPageMetadata} />
        <PageHeader metadata={relaxingSudokuPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            Sudoku is at its best when nothing is chasing you. {SITE_NAME} has a set of options that take the pressure out: a mistake limit
            you can remove, a quiet score, an optional timer, calm themes, and an app that plays the same with no connection and no ads.
        </p>
        <TechniqueSummary>
            <ul>
                <li>Choose Relaxed on the Home screen for no practical mistake limit; a replay of the game shows the limit as infinity.</li>
                <li>Calm play hides the score and ends each game with a calm summary instead.</li>
                <li>The timer has its own switch, so you can play without watching the clock.</li>
                <li>Pick a soft theme, or switch to dark mode, and set animations to off.</li>
                <li>The iOS and Android apps run fully offline, with no ads and no account.</li>
            </ul>
        </TechniqueSummary>
        <h2>No mistake limit</h2>
        <p>
            Before a game starts you choose how many mistakes it allows: Hardcore, Standard or Relaxed. Standard allows three. Relaxed lifts
            the cap far enough that a game is never cut short by wrong guesses, and a replay of the game shows the limit as infinity. It is
            the right setting for a slow evening, for learning a new technique by trying it, or for a first puzzle on{' '}
            <Link href={newbieSudokuPageMetadata.path}>Newbie</Link>.
        </p>
        <h2>Quiet scoring and no clock</h2>
        <p>
            In Settings, Calm play hides the score and finishes with a calm summary, and the Timer switch turns the on-screen clock off.
            Neither changes the puzzle; they only change how much of the game is framed as a performance.
        </p>
        <h2>Themes and motion</h2>
        <p>
            Settings offers Classic, Gold, Newspaper, High contrast and Colorblind safe themes, a dark mode switch, and a live-preview theme
            editor where you can set your own colors. Newspaper is a soft gray board with a paper-like feel. The Animations setting can
            follow your device, stay always on, or be turned off so changes appear instantly. Vibration can be turned off as well.
        </p>
        <h2>Offline, ad-free, account-free</h2>
        <p>
            Puzzles are generated and checked on your device, so once the iOS or Android app is installed a flight or a dead zone changes
            nothing, and there is nothing to log in to. See <Link href={whySuuudokuuuPageMetadata.path}>why {SITE_NAME}</Link> for what that
            means in practice.
        </p>
        <h2>More ways to make it comfortable</h2>
        <p>
            Larger digits, wider cell spacing and high-contrast colors are covered on the{' '}
            <Link href={accessibleSudokuPageMetadata.path}>accessible sudoku</Link> page, and the{' '}
            <Link href={sudokuForSeniorsPageMetadata.path}>sudoku for seniors</Link> page collects the settings people with less-sharp
            eyesight tend to want.
        </p>
        <OpenInApp />
        <FaqPage heading="Relaxing sudoku FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default RelaxingSudokuPage;
