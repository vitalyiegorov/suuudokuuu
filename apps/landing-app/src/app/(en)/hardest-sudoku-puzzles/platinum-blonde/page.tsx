import Link from 'next/link';

import { infinitySudokuPageMetadata } from '../../../../difficulty/metadata/infinity-sudoku-page.metadata.ts';
import { FamousPuzzleBoard } from '../../../../famous-puzzle/component/famous-puzzle-board.component.tsx';
import { FamousPuzzlePageHeader } from '../../../../famous-puzzle/component/famous-puzzle-page-header.component.tsx';
import { FamousPuzzleWalkthrough } from '../../../../famous-puzzle/component/famous-puzzle-walkthrough.component.tsx';
import { FAMOUS_PUZZLES } from '../../../../famous-puzzle/constant/famous-puzzles.constant.ts';
import { hardestSudokuPuzzlesPageMetadata } from '../../../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts';
import { platinumBlondePageMetadata } from '../../../../famous-puzzle/metadata/platinum-blonde-page.metadata.ts';
import { FaqPage } from '../../../../seo/component/faq-page.component.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(platinumBlondePageMetadata);

const FAQ_ENTRIES = [
    {
        question: 'How hard is Platinum Blonde?',
        answer: 'It is commonly rated around SE 10.9, which puts it among the hardest puzzles ever published, between AI Escargot and Everest.'
    },
    {
        question: 'Can I play Platinum Blonde in the app?',
        answer: (
            <>
                Yes. Use the play-in-app button above, or play the <Link href={infinitySudokuPageMetadata.path}>Infinity tier</Link>, which
                serves it with the other record puzzles.
            </>
        )
    }
];

const PlatinumBlondePage = () => (
    <main>
        <FamousPuzzlePageHeader metadata={platinumBlondePageMetadata} />
        <p>
            Platinum Blonde is a 21-clue sudoku built specifically to push the Sudoku Explainer scale, and it is commonly rated around SE
            10.9 — above AI Escargot, below Everest and Golden Nugget. Its givens run in a band from the top-right corner to the
            bottom-left, so the opening looks deceptively open. Play it below, print it, or read the engine’s solution.
        </p>
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.PLATINUM_BLONDE}>Platinum Blonde, 21 givens, as published.</FamousPuzzleBoard>
        <h2>Where Platinum Blonde comes from</h2>
        <p>
            Platinum Blonde comes from the era when solvers raced to find grids that defeated every named technique. Rather than being
            designed around a pattern a human would recognise, it was found by searching for resistance to logic, and the difficulty only
            shows once ordinary subsets and fish run out and the solve has to fall back on chains and nets that span the whole board.
        </p>
        <p>
            Source: <a href="https://groups.google.com/g/sci.math/c/HXZfuNub7Cs">sci.math, “Platinum Blonde”</a>. The SE figure is the
            published rating the Infinity corpus carries, not a Suuudokuuu measurement. The other record grids are on the{' '}
            <Link href={hardestSudokuPuzzlesPageMetadata.path}>hardest sudoku puzzles</Link> page.
        </p>
        <h2>The Platinum Blonde solution, step by step</h2>
        <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.PLATINUM_BLONDE} />
        <FaqPage heading="Platinum Blonde sudoku FAQ" entries={FAQ_ENTRIES} />
    </main>
);

export default PlatinumBlondePage;
