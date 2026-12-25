import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { use } from 'react';
import Reanimated from 'react-native-reanimated';

import { cs } from '@rnw-community/shared';

import { useSettings } from '../../../settings/query/use-settings.query';
import { ThemeContext } from '../../../theme/context/theme.context';
import { useCandidateFontSize } from '../../hooks/use-candidate-font-size.hook';
import { useFieldCellState } from '../../hooks/use-field-cell-state.hook';

import { FieldCellCandidateStyles as styles } from './field-cell-candidate.styles';

import type { CellInterface } from '@suuudokuuu/generator';

interface Props {
    readonly cell: CellInterface;
    readonly cellSize: number;
}

const textCandidatePositionStyles: Record<number, typeof styles.textCandidatePosition2> = {
    1: styles.textCandidatePosition1,
    2: styles.textCandidatePosition2,
    3: styles.textCandidatePosition3,
    4: styles.textCandidatePosition4,
    5: styles.textCandidatePosition5,
    6: styles.textCandidatePosition6,
    7: styles.textCandidatePosition7,
    8: styles.textCandidatePosition8,
    9: styles.textCandidatePosition9
};

export const FieldCellCandidates = ({ cell, cellSize }: Props) => {
    const { theme } = use(ThemeContext);
    const { activeValue, candidates, eliminatedCandidates, isActive, patternCandidates, shouldShowCandidates } = useFieldCellState(cell);

    const fontSize = useCandidateFontSize(cellSize);
    const { showActiveCandidates } = useSettings();

    const patternCandidateStyle = {
        color: isActive ? theme.colors.board.selectedText : theme.colors.text.primary,
        fontFamily: 'Inter_700Bold'
    };

    const getCandidateTextStyles = (candidate: number) => {
        const textCandidatePositionStyle = textCandidatePositionStyles[candidate];
        const isCandidateActive = candidate === activeValue;
        const isCandidateEliminated = eliminatedCandidates.includes(candidate);

        return [
            resolveUnistyleForAnimated(styles.textCandidate(cellSize)),
            {
                fontSize,
                color: isActive ? theme.colors.board.selectedText : theme.colors.candidate.text
            },
            cs(isCandidateActive && showActiveCandidates, {
                backgroundColor: theme.colors.candidate.fillSelected,
                color: theme.colors.candidate.textSelected
            }),
            cs(patternCandidates.includes(candidate), patternCandidateStyle),
            cs(isCandidateEliminated, {
                color: isActive ? theme.colors.board.selectedText : theme.colors.danger,
                textDecorationLine: 'line-through'
            }),
            resolveUnistyleForAnimated(textCandidatePositionStyle(cellSize))
        ];
    };

    if (!shouldShowCandidates) {
        return null;
    }

    return candidates.map(candidate => (
        <Reanimated.Text allowFontScaling={false} key={`candidate-${candidate}`} style={getCandidateTextStyles(candidate)}>
            {candidate}
        </Reanimated.Text>
    ));
};
