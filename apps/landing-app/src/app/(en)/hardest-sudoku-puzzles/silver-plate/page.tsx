import Link from 'next/link';

import { infinitySudokuPageMetadata } from '../../../../difficulty/metadata/infinity-sudoku-page.metadata.ts';
import { FamousPuzzleBoard } from '../../../../famous-puzzle/component/famous-puzzle-board.component.tsx';
import { FamousPuzzlePageHeader } from '../../../../famous-puzzle/component/famous-puzzle-page-header.component.tsx';
import { FamousPuzzleWalkthrough } from '../../../../famous-puzzle/component/famous-puzzle-walkthrough.component.tsx';
import { FAMOUS_PUZZLES } from '../../../../famous-puzzle/constant/famous-puzzles.constant.ts';
import { hardestSudokuPuzzlesPageMetadata } from '../../../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts';
import { kolkPageMetadata } from '../../../../famous-puzzle/metadata/kolk-page.metadata.ts';
import { silverPlatePageMetadata } from '../../../../famous-puzzle/metadata/silver-plate-page.metadata.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(silverPlatePageMetadata);

const SilverPlatePage = () => (
    <main>
        <FamousPuzzlePageHeader metadata={silverPlatePageMetadata} />
        <p>
            Silver Plate is a 21-clue sudoku from the Sudoku Players’ Forum list of the hardest known puzzles, rated SE 11.5 there — a notch
            below the 11.9 grids at the very top and still far beyond anything a newspaper prints. Play it below, print it, or follow the
            engine’s solution further down.
        </p>
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.SILVER_PLATE}>
            Silver Plate, 21 givens, as listed on the Sudoku Players’ Forum.
        </FamousPuzzleBoard>
        <h2>Where Silver Plate comes from</h2>
        <p>
            Like <Link href={kolkPageMetadata.path}>Kolk</Link>, Silver Plate is one of the named grids in the forum’s long-running “hardest
            sudokus” thread, the list where solvers collect and rate the hardest grids they find. The figure here is the forum’s published
            rating, carried by the Suuudokuuu <Link href={infinitySudokuPageMetadata.path}>Infinity</Link> corpus, not a Suuudokuuu
            measurement.
        </p>
        <p>
            Source:{' '}
            <a href="http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539.html">
                Sudoku Players’ Forum, “The hardest sudokus (new thread)”
            </a>
            . Every other record grid is on the <Link href={hardestSudokuPuzzlesPageMetadata.path}>hardest sudoku puzzles</Link> page.
        </p>
        <h2>The Silver Plate solution, step by step</h2>
        <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.SILVER_PLATE} />
    </main>
);

export default SilverPlatePage;
