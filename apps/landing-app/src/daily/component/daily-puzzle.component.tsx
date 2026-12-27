import { useLingui } from '@lingui/react/macro';
import { forgeSerializablePuzzle, getDailyDifficulty, getDailyPuzzleSeed } from '@suuudokuuu/puzzle-forge';
import Link from 'next/link';

import { PlayablePuzzleBoard } from '../../difficulty/component/playable-puzzle-board.component.tsx';
import { DIFFICULTY_NAMES } from '../../difficulty/constant/difficulty-names.constant.ts';
import { DIFFICULTY_PAGE_PATHS } from '../../difficulty/constant/difficulty-page-paths.constant.ts';
import { ChatPlayButtons } from '../../product/component/chat-play-buttons.component.tsx';
import { buildChatPlayLabels } from '../../product/util/build-chat-play-labels.util.ts';
import { countClues } from '../../puzzle/util/count-clues.util.ts';
import { sudokuDifficultyRatingPageMetadata } from '../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { SolvePathBuilder } from '../../solver/class/solve-path-builder.class.ts';
import { getSolvePathTechniques } from '../../solver/util/get-solve-path-techniques.util.ts';
import { TechniqueLinkList } from '../../technique/component/technique-link-list.component.tsx';
import { formatDailyDate } from '../util/format-daily-date.util.ts';

import { DailyPuzzleAppLink } from './daily-puzzle-app-link.component.tsx';
import { DailyPuzzleSolution } from './daily-puzzle-solution.component.tsx';

interface Props {
    date: string;
}

export const DailyPuzzle = ({ date }: Props) => {
    const { i18n } = useLingui();
    const difficulty = getDailyDifficulty(date);
    const puzzle = forgeSerializablePuzzle(difficulty, getDailyPuzzleSeed(date));
    const chatPlayLabels = buildChatPlayLabels(i18n);
    const { revealedCellCount, steps } = new SolvePathBuilder(puzzle.sudokuString).build();
    const formattedDate = formatDailyDate(date);
    const difficultyName = DIFFICULTY_NAMES[difficulty];
    const ratingLabel = puzzle.isRatingCeiling ? `${puzzle.rating}+` : String(puzzle.rating);

    return (
        <>
            <p>
                The daily sudoku for {formattedDate} is a <Link href={DIFFICULTY_PAGE_PATHS[difficulty]}>{difficultyName}</Link> puzzle with{' '}
                {countClues(puzzle.sudokuString)} clues and an SE rating of {ratingLabel}. It is the same grid the Suuudokuuu app serves as
                its daily challenge that day, everywhere in the world: the board is forged from the UTC date alone, so the app, this page
                and the archive all arrive at it independently.
            </p>
            <div className="daily-puzzle__play">
                <PlayablePuzzleBoard chatPlayLabels={chatPlayLabels} difficulty={difficulty} puzzle={puzzle}>
                    The {difficultyName} daily sudoku for {formattedDate}.
                </PlayablePuzzleBoard>
                <DailyPuzzleAppLink date={date} difficulty={difficulty} puzzle={puzzle} />
                <ChatPlayButtons difficulty={difficulty} labels={chatPlayLabels} puzzle={puzzle.sudokuString} />
            </div>
            <dl className="solver-output">
                <dt className="solver-output__term">Difficulty</dt>
                <dd className="solver-output__description">{difficultyName}</dd>
                <dt className="solver-output__term">SE rating</dt>
                <dd className="solver-output__description">{ratingLabel}</dd>
                <dt className="solver-output__term">Solution steps</dt>
                <dd className="solver-output__description">{steps.length}</dd>
            </dl>
            <h2>Techniques this puzzle needs</h2>
            <p>
                Solved the way the SE rating measures it, reaching for the cheapest technique that still makes progress, this puzzle needs{' '}
                <TechniqueLinkList techniques={getSolvePathTechniques(steps)} />. The hardest of them sets its rating; the{' '}
                <Link href={sudokuDifficultyRatingPageMetadata.path}>sudoku difficulty rating guide</Link> explains the scale.
            </p>
            <DailyPuzzleSolution
                formattedDate={formattedDate}
                revealedCellCount={revealedCellCount}
                solutionString={puzzle.solutionString}
                steps={steps}
            />
        </>
    );
};
