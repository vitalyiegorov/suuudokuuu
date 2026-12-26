import Link from 'next/link';

import { FamousPuzzleBoard } from '../../../../famous-puzzle/component/famous-puzzle-board.component.tsx';
import { FamousPuzzlePageHeader } from '../../../../famous-puzzle/component/famous-puzzle-page-header.component.tsx';
import { FamousPuzzleWalkthrough } from '../../../../famous-puzzle/component/famous-puzzle-walkthrough.component.tsx';
import { FAMOUS_PUZZLES } from '../../../../famous-puzzle/constant/famous-puzzles.constant.ts';
import { easterMonsterPageMetadata } from '../../../../famous-puzzle/metadata/easter-monster-page.metadata.ts';
import { hardestSudokuPuzzlesPageMetadata } from '../../../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts';
import { FaqPage } from '../../../../seo/component/faq-page.component.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { solverPageMetadata } from '../../../../solver/metadata/solver-page.metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(easterMonsterPageMetadata);

const FAQ_ENTRIES = [
    {
        question: 'Has Easter Monster been solved without a computer?',
        answer: 'Yes. Bob Hanson and Dave Marans published a complete logical solution in 2008, and it is the best-known human solution of any record puzzle.'
    },
    {
        question: 'What is the SE rating of Easter Monster?',
        answer: 'Suuudokuuu’s own rater reports it at its ceiling, which means harder than every technique the engine implements. This page does not quote an outside figure.'
    }
];

const EasterMonsterPage = () => (
    <main>
        <FamousPuzzlePageHeader metadata={easterMonsterPageMetadata} />
        <p>
            Easter Monster is a 21-clue sudoku from the solving community’s lists of the hardest known puzzles, famous less for a number
            than for a result: Bob Hanson and Dave Marans published a complete logical solution for it in 2008. Play the grid below, print
            it, or compare their human solution with the engine’s walkthrough further down.
        </p>
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.EASTER_MONSTER}>
            Easter Monster as published by Hanson and Marans (2008), 21 givens.
        </FamousPuzzleBoard>
        <h2>Where Easter Monster comes from</h2>
        <p>
            Its givens form an almost symmetrical pattern, and that symmetry is what made a human-sized proof possible at all. SudokuOne
            calls it perhaps the most difficult sudoku ever solved without a computer solver. It is not part of the Suuudokuuu Infinity
            corpus.
        </p>
        <p>
            Sources: <a href="https://www.stolaf.edu/people/hansonr/sudoku/easter_monster.htm">Hanson and Marans, “Easter Monster”</a> and{' '}
            <a href="https://www.sudokuone.com/sweb/extra/easter/a_em.htm">SudokuOne, “A General Sudoku Logic”</a>. The other record grids
            are on the <Link href={hardestSudokuPuzzlesPageMetadata.path}>hardest sudoku puzzles</Link> page.
        </p>
        <h2>The Easter Monster solution, step by step</h2>
        <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.EASTER_MONSTER} />
        <p>
            The engine’s route is not Hanson and Marans’ route. Theirs is one long, hand-built argument that exploits the symmetry; the
            engine has no notion of symmetry and grinds forward one cheapest step at a time. Replay any of its steps in the{' '}
            <Link href={solverPageMetadata.path}>step-by-step solver</Link> to see it on a live board.
        </p>
        <FaqPage heading="Easter Monster sudoku FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default EasterMonsterPage;
