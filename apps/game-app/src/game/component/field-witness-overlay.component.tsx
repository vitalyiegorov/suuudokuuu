import { StepScriptStepKindEnum, buildStepScriptState } from '@suuudokuuu/field-core';
import { View } from 'react-native';
import Svg from 'react-native-svg';

import { isDefined, isPositiveNumber } from '@rnw-community/shared';

import { HintVisibleLinkCountConstant } from '../constant/hint-visible-link-count.constant.ts';
import { FieldWitnessOverlaySelectorsEnum } from '../enum/field-witness-overlay-selectors.enum.ts';
import { useGameSnapshot } from '../hook/use-game-snapshot.hook.ts';
import { FieldWitnessOverlayStyles as styles } from '../style/field-witness-overlay.style.ts';

import { FieldBranchWitness } from './field-branch-witness.component.tsx';
import { FieldChainWitness } from './field-chain-witness.component.tsx';

interface Props {
    readonly cellMargin: number;
    readonly cellSize: number;
}

export const FieldWitnessOverlay = ({ cellMargin, cellSize }: Props) => {
    const { field, hintLevel, revealedImplicationCount, stepIndex, stepScript } = useGameSnapshot();
    const { explanation } = buildStepScriptState(stepScript, stepIndex, hintLevel);

    if (!isDefined(explanation) || !isPositiveNumber(cellSize)) {
        return null;
    }

    const boardSize = cellSize * 9 + cellMargin * 2;
    const isChain = explanation.kind === StepScriptStepKindEnum.SHOW_CHAIN;
    const firstVisibleLinkIndex = Math.max(revealedImplicationCount - HintVisibleLinkCountConstant, 0);
    const testID = isChain ? FieldWitnessOverlaySelectorsEnum.Chain : FieldWitnessOverlaySelectorsEnum.Branch;

    return (
        <View style={styles.overlay}>
            <Svg accessible={false} height={boardSize} pointerEvents="none" testID={testID} width={boardSize}>
                {isChain ? (
                    <FieldChainWitness
                        boardSize={boardSize}
                        cellMargin={cellMargin}
                        cellSize={cellSize}
                        chain={explanation.chain.slice(firstVisibleLinkIndex, revealedImplicationCount + 1)}
                        filledCells={field.flat().filter(cell => cell.value !== 0)}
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
