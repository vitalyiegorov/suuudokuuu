import { StepScriptStepKindEnum, buildStepScriptState } from '@suuudokuuu/field-core';
import { View } from 'react-native';
import Svg from 'react-native-svg';

import { isDefined, isPositiveNumber } from '@rnw-community/shared';

import { HintVisibleLinkCountConstant } from '../../constant/hint-visible-link-count.constant';
import { useGameSnapshot } from '../../hooks/use-game-snapshot.hook';
import { FieldBranchWitness } from '../field-branch-witness/field-branch-witness';
import { FieldChainWitness } from '../field-chain-witness/field-chain-witness';

import { FieldWitnessOverlaySelectors } from './field-witness-overlay.selectors';
import { FieldWitnessOverlayStyles as styles } from './field-witness-overlay.styles';

interface Props {
    readonly cellMargin: number;
    readonly cellSize: number;
}

export const FieldWitnessOverlay = ({ cellMargin, cellSize }: Props) => {
    const snapshot = useGameSnapshot();

    const { explanation, revealedImplicationCount } = buildStepScriptState(
        snapshot.stepScript,
        snapshot.stepIndex,
        snapshot.hintLevel,
        snapshot.revealedImplicationCount
    );

    if (!isDefined(explanation) || !isPositiveNumber(cellSize)) {
        return null;
    }

    const boardSize = cellSize * 9 + cellMargin * 2;
    const isChain = explanation.kind === StepScriptStepKindEnum.SHOW_CHAIN;
    const firstVisibleLinkIndex = Math.max(revealedImplicationCount - HintVisibleLinkCountConstant, 0);
    const testID = isChain ? FieldWitnessOverlaySelectors.Chain : FieldWitnessOverlaySelectors.Branch;

    return (
        <View style={styles.overlay}>
            <Svg accessible={false} height={boardSize} pointerEvents="none" testID={testID} width={boardSize}>
                {isChain ? (
                    <FieldChainWitness
                        boardSize={boardSize}
                        cellMargin={cellMargin}
                        cellSize={cellSize}
                        chain={explanation.chain.slice(firstVisibleLinkIndex, revealedImplicationCount + 1)}
                        filledCells={snapshot.field.flat().filter(cell => cell.value !== 0)}
                    />
                ) : (
                    <FieldBranchWitness
                        cellMargin={cellMargin}
                        cellSize={cellSize}
                        revealedImplicationCount={revealedImplicationCount}
                        step={explanation}
                    />
                )}
            </Svg>
        </View>
    );
};
