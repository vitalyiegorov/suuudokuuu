import { FieldEngine } from '@suuudokuuu/field-core';
import { useFieldSnapshot } from '@suuudokuuu/field-core/react';
import { useState } from 'react';

import { isDefined } from '@rnw-community/shared';

import { useGameControls } from '../hook/use-game-controls.hook.ts';
import { useGameProgress } from '../hook/use-game-progress.hook.ts';
import { useModelContext } from '../hook/use-model-context.hook.ts';
import { getHintLesson } from '../util/get-hint-lesson.util.ts';

import { GameActions } from './game-actions.component.tsx';
import { GameBoard } from './game-board.component.tsx';
import { GameHeader } from './game-header.component.tsx';
import { GameKeypad } from './game-keypad.component.tsx';
import { GameMenu } from './game-menu.component.tsx';
import { GamePlayfield } from './game-playfield.component.tsx';
import { HintPanel } from './hint-panel.component.tsx';
import { SolvedPanel } from './solved-panel.component.tsx';

import type { WidgetGameInterface } from '../interface/widget-game.interface.ts';
import type { WidgetProgressInterface } from '../interface/widget-progress.interface.ts';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { FieldSnapshotInterface } from '@suuudokuuu/field-core';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { MouseEvent, ReactNode } from 'react';

const getLayoutState = ({ isWon, stepScript }: Pick<FieldSnapshotInterface, 'isWon' | 'stepScript'>): string => {
    if (isWon) {
        return 'solved';
    }

    return isDefined(stepScript) ? 'hint' : 'play';
};

interface Props {
    readonly app: App;
    readonly game: WidgetGameInterface;
    readonly children: ReactNode;
    readonly isPending: boolean;
    readonly onLoadPuzzle?: (difficulty: DifficultyEnum | null, focusFirstEditable: boolean) => void;
}

const cloneCandidateValues = (candidates: WidgetProgressInterface['candidates']) =>
    Object.fromEntries(Object.entries(candidates).map(([key, values]) => [key, [...values]]));

const createGameEngine = ({ progress, puzzle }: WidgetGameInterface): FieldEngine =>
    new FieldEngine({
        sudokuString: progress?.progress ?? puzzle.puzzle,
        originalPuzzleString: puzzle.puzzle,
        difficulty: puzzle.difficulty,
        ...(isDefined(puzzle.solution) && { solutionString: puzzle.solution }),
        ...(isDefined(progress) && {
            candidates: cloneCandidateValues(progress.candidates),
            eliminatedCandidates: cloneCandidateValues(progress.eliminatedCandidates),
            mistakes: progress.mistakes
        })
    });

export const SudokuGame = ({ app, children, game, isPending, onLoadPuzzle }: Props) => {
    const { focusFirstEditable, puzzle } = game;
    const [engine] = useState(() => createGameEngine(game));
    const snapshot = useFieldSnapshot(engine);
    const elapsedSeconds = useGameProgress(game, snapshot);
    const layoutState = getLayoutState(snapshot);
    const lesson = getHintLesson(snapshot.stepScript, engine.Sudoku, snapshot.eliminatedCandidates);
    const solvedProps = isDefined(onLoadPuzzle)
        ? { onNewPuzzle: (event: MouseEvent<HTMLButtonElement>) => onLoadPuzzle(puzzle.difficulty, event.detail === 0) }
        : {};
    const menuTools = isDefined(onLoadPuzzle)
        ? {
              onDailyPuzzle: (shouldFocusFirst: boolean) => onLoadPuzzle(null, shouldFocusFirst),
              ...(!snapshot.isWon && { onNewPuzzle: onLoadPuzzle })
          }
        : {};
    const { canErase, hintPageIndex, mistakeCell, setHintPageIndex, onApplyHint, onCloseHint, onDigit, onErase, onHint, onRedo, onUndo } =
        useGameControls(engine, snapshot, focusFirstEditable === true);
    const goBack = () => setHintPageIndex(hintPageIndex - 1);
    const handleHintPrimary = hintPageIndex === lesson.length - 1 ? onApplyHint : () => setHintPageIndex(hintPageIndex + 1);

    useModelContext(app, puzzle, snapshot);

    return (
        <div className="game" data-state={layoutState}>
            <GameHeader elapsedSeconds={elapsedSeconds} isSolved={snapshot.isWon} mistakes={snapshot.mistakes} puzzle={puzzle}>
                <div className="game-header__actions">
                    <GameMenu app={app} isPending={isPending} puzzle={puzzle} {...menuTools} />
                    {children}
                </div>
            </GameHeader>
            <div className="game__body">
                <GamePlayfield hintPageIndex={hintPageIndex} layoutState={layoutState}>
                    <GameBoard
                        engine={engine}
                        hintPages={lesson}
                        hintPageIndex={hintPageIndex}
                        onDigit={onDigit}
                        originalPuzzle={puzzle.puzzle}
                        {...(isDefined(mistakeCell) && { mistakeCell })}
                    />
                    {snapshot.isWon ? (
                        <SolvedPanel
                            app={app}
                            elapsedSeconds={elapsedSeconds}
                            isPending={isPending}
                            mistakes={snapshot.mistakes}
                            puzzle={puzzle}
                            {...solvedProps}
                        />
                    ) : (
                        <HintPanel
                            stepScript={snapshot.stepScript}
                            pageIndex={hintPageIndex}
                            pages={lesson}
                            onBack={goBack}
                            onPrimary={handleHintPrimary}
                            onClose={onCloseHint}
                        />
                    )}
                </GamePlayfield>
                {!snapshot.isWon && (
                    <div className="game__controls">
                        <GameActions
                            canErase={canErase}
                            engine={engine}
                            onErase={onErase}
                            onHint={onHint}
                            onRedo={onRedo}
                            onUndo={onUndo}
                        />
                        <GameKeypad engine={engine} onDigit={onDigit} />
                    </div>
                )}
            </div>
        </div>
    );
};
