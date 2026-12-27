import { useAtomValue } from '@effect/atom-react/Hooks';
import { useAppLayout } from '@suuudokuuu/ui';
import * as AsyncResult from 'effect/reactivity/AsyncResult';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { getChallengeAwayRanges } from '../../challenge/util/get-challenge-away-ranges.util.ts';
import { useBoardGeometry } from '../../game/hook/use-board-geometry.hook.ts';
import { decodeSharedGameState } from '../../game/util/decode-shared-game-state.util.ts';
import { getTimelineCellSteps } from '../../game/util/get-timeline-cell-steps.util.ts';
import { ReplayActions } from '../component/replay-actions.component.tsx';
import { ReplayControls } from '../component/replay-controls.component.tsx';
import { ReplayField } from '../component/replay-field.component.tsx';
import { ReplayHeader } from '../component/replay-header.component.tsx';
import { ReplayStepCard } from '../component/replay-step-card.component.tsx';
import { ReplayStepNavigation } from '../component/replay-step-navigation.component.tsx';
import { ReplayTechnique } from '../component/replay-technique.component.tsx';
import { completedGamesAtom } from '../store/completed-games-atom.store.ts';
import { ReplayScreenStyles as styles } from '../style/replay-screen.style.ts';
import { getReplayTimeline } from '../util/get-replay-timeline.util.ts';
import { getSudokuAtStep } from '../util/get-sudoku-at-step.util.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';

interface Props {
    readonly difficulty: DifficultyEnum;
    readonly completedAt: number;
}

export const ReplayScreen = ({ difficulty, completedAt }: Props) => {
    const { sizeClass } = useAppLayout();
    const isWideLayout = sizeClass === 'wide';

    const completedGamesResult = useAtomValue(completedGamesAtom);
    const [currentStep, setCurrentStep] = useState(0);
    const { cellSize: boardCellSize, cellMargin: boardCellMargin, onBoardAreaLayout } = useBoardGeometry(0);
    const completedGame = AsyncResult.getOrElse(completedGamesResult, () => []).find(
        game => game.difficulty === difficulty && game.completedAt === completedAt
    );
    const { gameState } = decodeSharedGameState(completedGame?.encodedState ?? '');

    if (AsyncResult.isInitial(completedGamesResult)) {
        return null;
    }

    if (!isDefined(completedGame) || !isNotEmptyString(gameState.sudokuString)) {
        return <Redirect href="/history" />;
    }

    const replayTimeline = getReplayTimeline(gameState);
    const totalSteps = getTimelineCellSteps(replayTimeline.events).length;

    const handlePrevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };
    const handleNextStep = () => {
        if (currentStep < totalSteps) {
            setCurrentStep(currentStep + 1);
        }
    };
    const handleScrubStep = (step: number) => {
        setCurrentStep(Math.min(Math.max(step, 0), totalSteps));
    };

    const { sudoku, highlightedCellKey, elapsedTime, moveClassification, isHintedMove } = getSudokuAtStep(gameState, currentStep);
    const awayRanges = getChallengeAwayRanges(replayTimeline.events, completedGame.elapsedTime);
    const headerRow = (
        <ReplayHeader game={completedGame} gameState={gameState}>
            <ReplayActions />
        </ReplayHeader>
    );

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                {isWideLayout ? null : headerRow}

                <View onLayout={onBoardAreaLayout} style={styles.fieldWrapper}>
                    <ReplayField
                        cellMargin={boardCellMargin}
                        cellSize={boardCellSize}
                        highlightedCellKey={highlightedCellKey}
                        sudoku={sudoku}
                    />
                </View>

                <View style={styles.controlsColumn}>
                    {isWideLayout ? headerRow : null}

                    <ReplayControls>
                        <ReplayStepCard
                            awayRanges={awayRanges}
                            currentStep={currentStep}
                            elapsedTime={elapsedTime}
                            onScrubStep={handleScrubStep}
                            totalSteps={totalSteps}
                        >
                            <ReplayTechnique classification={moveClassification} isHinted={isHintedMove} />
                        </ReplayStepCard>
                        <ReplayStepNavigation
                            currentStep={currentStep}
                            onNextStep={handleNextStep}
                            onPrevStep={handlePrevStep}
                            totalSteps={totalSteps}
                        />
                    </ReplayControls>
                </View>
            </View>
        </View>
    );
};
