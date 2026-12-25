import { use } from 'react';
import { Text } from 'react-native';

import { cs } from '@rnw-community/shared';

import { useSettings } from '../../../settings/query/use-settings.query';
import { ThemeContext } from '../../../theme/context/theme.context';
import { useCandidateFontSize } from '../../hooks/use-candidate-font-size.hook';

import type { FieldCellStateInterface } from '@suuudokuuu/field-core';
import type { TextStyle } from 'react-native';

const candidatesPerRow = 3;

interface Props {
    readonly cellSize: number;
    readonly state: FieldCellStateInterface;
}

export const FieldCellCandidates = ({ cellSize, state }: Props) => {
    const { activeCandidate, patternCandidates, shouldShowCandidates } = state;
    const { candidates, eliminatedCandidates, isActive } = state.content;

    const { theme } = use(ThemeContext);

    const fontSize = useCandidateFontSize(cellSize);
    const { showActiveCandidates } = useSettings();

    if (!shouldShowCandidates) {
        return null;
    }

    const candidateSize = (cellSize - 2) / candidatesPerRow;
    const textStyle: TextStyle = {
        color: isActive ? theme.colors.board.selectedText : theme.colors.candidate.text,
        fontFamily: 'Inter_500Medium',
        fontSize,
        height: Math.ceil(candidateSize),
        includeFontPadding: false,
        lineHeight: Math.ceil(candidateSize),
        position: 'absolute',
        textAlign: 'center',
        textAlignVertical: 'center',
        width: candidateSize
    };
    const patternCandidateStyle = {
        color: isActive ? theme.colors.board.selectedText : theme.colors.text.primary,
        fontFamily: 'Inter_700Bold'
    };

    return candidates.map(candidate => {
        const candidateStyles = [
            textStyle,
            {
                left: ((candidate - 1) % candidatesPerRow) * candidateSize,
                top: Math.floor((candidate - 1) / candidatesPerRow) * candidateSize
            },
            cs(candidate === activeCandidate && showActiveCandidates, {
                backgroundColor: theme.colors.candidate.fillSelected,
                color: theme.colors.candidate.textSelected
            }),
            cs(patternCandidates.includes(candidate), patternCandidateStyle),
            cs(eliminatedCandidates.includes(candidate), {
                color: isActive ? theme.colors.board.selectedText : theme.colors.danger,
                textDecorationLine: 'line-through'
            })
        ];

        return (
            <Text allowFontScaling={false} key={`candidate-${candidate}`} style={candidateStyles}>
                {candidate}
            </Text>
        );
    });
};
