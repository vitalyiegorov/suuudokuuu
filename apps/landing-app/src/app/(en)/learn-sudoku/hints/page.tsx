import Link from 'next/link';

import { SITE_NAME } from '../../../../@generic/constant/site-name.constant.ts';
import { SITE_PLAY_URL } from '../../../../@generic/constant/site-play-url.constant.ts';
import { homePageMetadata } from '../../../../home/metadata/home-page.metadata.ts';
import { HintDemo } from '../../../../lesson/component/hint-demo.component.tsx';
import { learnSudokuPageMetadata } from '../../../../lesson/metadata/learn-sudoku-page.metadata.ts';
import { sudokuHintsDemoPageMetadata } from '../../../../lesson/metadata/sudoku-hints-demo-page.metadata.ts';
import { sudokuReplayPageMetadata } from '../../../../lesson/metadata/sudoku-replay-page.metadata.ts';
import { ArticleSchema } from '../../../../seo/component/article-schema.component.tsx';
import { FaqPage } from '../../../../seo/component/faq-page.component.tsx';
import { PageHeader } from '../../../../seo/component/page-header.component.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { solverPageMetadata } from '../../../../solver/metadata/solver-page.metadata.ts';
import { TechniqueSummary } from '../../../../technique/component/technique-summary.component.tsx';
import { techniquesPageMetadata } from '../../../../technique/metadata/techniques-page.metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuHintsDemoPageMetadata);

const BREADCRUMBS = [
    { label: 'Home', path: homePageMetadata.path },
    { label: 'Learn sudoku', path: learnSudokuPageMetadata.path },
    { label: 'Sudoku hints explained' }
];

const FAQ_ENTRIES = [
    {
        question: 'Does a hint just fill in the answer?',
        answer: 'No. It starts with the technique and region, then the pattern, then a walkthrough. You decide how many levels to open.'
    },
    {
        question: 'Does asking for a hint cost points?',
        answer: 'Yes. In the app each hint level is charged when you reveal it, and closing a hint keeps only the levels you saw.'
    },
    {
        question: 'Are hints available on the hardest puzzles?',
        answer: 'Yes. A setting called hints on the hardest puzzles offers them on Nightmare, Hell and Infinity as well, and it is on by default.'
    }
];

const SudokuHintsDemoPage = () => (
    <main>
        <ArticleSchema metadata={sudokuHintsDemoPageMetadata} />
        <PageHeader metadata={sudokuHintsDemoPageMetadata} breadcrumbs={BREADCRUMBS} />
        <p>
            A good hint teaches the move instead of handing it over. The board below runs the same hint stepper as the {SITE_NAME} app, on a
            real puzzle in your browser: ask for a hint, then step through it one level at a time.
        </p>
        <TechniqueSummary>
            <ul>
                <li>Level one names the technique and the row, column or box to look in.</li>
                <li>Level two highlights the pattern cells on the board.</li>
                <li>Level three walks through the reasoning step by step, ending on the digit to place.</li>
            </ul>
        </TechniqueSummary>
        <h2>Try the hint stepper</h2>
        <HintDemo>
            Press the button to turn this board into a live one, then ask for a hint. Placements you make yourself work too.
        </HintDemo>
        <h2>How the hint levels work</h2>
        <p>
            Each hint starts as light as possible. In the app a hint has up to four levels: the technique and region, the pattern cells, the
            full walkthrough, and placing the digit. Each level is charged against your score only when you reveal it, so you pay for
            exactly as much help as you used, and a nudge costs less than the whole answer. This demo keeps the first three levels and lets
            you apply the result to the board.
        </p>
        <h2>Why the hints name techniques</h2>
        <p>
            The hint comes from the same detector that powers the <Link href={techniquesPageMetadata.path}>technique guides</Link>, so the
            name it gives is one you can look up and practice. Over time you stop needing the second and third level, because you recognise
            the pattern from the first. For a puzzle that is not from the game, the{' '}
            <Link href={solverPageMetadata.path}>step-by-step solver</Link> narrates every move the same way.
        </p>
        <h2>After the hint</h2>
        <p>
            Once a puzzle is finished you can replay it and see which moves came from hints. See{' '}
            <Link href={sudokuReplayPageMetadata.path}>review your solve</Link>.
        </p>
        <a className="hero__cta" href={SITE_PLAY_URL}>
            Play {SITE_NAME} now
        </a>
        <FaqPage heading="Sudoku hints FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default SudokuHintsDemoPage;
