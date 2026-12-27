import { use } from 'react';
import { View } from 'react-native';

import { ChallengeConditionsRow } from '../../challenge/component/challenge-conditions-row.component.tsx';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DifficultyComplexityPreviewCells } from '../constant/difficulty-complexity-preview-cells.constant.ts';
import { DifficultyComplexitySliderStyles as styles } from '../style/difficulty-complexity-slider.style.ts';

import { DifficultyComplexityPreviewCell } from './difficulty-complexity-preview-cell.component.tsx';

const DifficultyComplexitySliderActiveCellBaseCount = 5;
const DifficultyComplexitySliderActiveCellStep = 4;
const DifficultyComplexitySliderPreviewCellBaseOpacity = 0.44;
const DifficultyComplexitySliderPreviewCellOpacityStep = 0.1;

interface Props {
    readonly isChallengeMode: boolean;
    readonly maxMistakes: number;
    readonly selectedDifficultyDescription: string;
    readonly selectedDifficultyLabel: string;
    readonly selectedIndex: number;
}

export const DifficultyComplexityPreview = (props: Props) => {
    const { isChallengeMode, maxMistakes, selectedDifficultyDescription, selectedDifficultyLabel, selectedIndex } = props;
    const { theme } = use(ThemeContext);
    const activeCellCount = DifficultyComplexitySliderActiveCellBaseCount + selectedIndex * DifficultyComplexitySliderActiveCellStep;
    const activeCellOpacity =
        DifficultyComplexitySliderPreviewCellBaseOpacity + selectedIndex * DifficultyComplexitySliderPreviewCellOpacityStep;
    const previewBorderColor = isChallengeMode ? theme.colors.text.primary : theme.colors.surface.border;
    const previewStyles = [styles.preview(isChallengeMode), { backgroundColor: 'transparent', borderColor: previewBorderColor }];
    const challengeConditions = isChallengeMode ? <ChallengeConditionsRow /> : null;
    const previewGridFrameStyles = [styles.previewGridFrame, { borderColor: theme.colors.surface.border }];
    const titleStyles = [styles.previewTitle, { color: theme.colors.text.primary }];
    const subtitleStyles = [styles.subtitle, { color: theme.colors.text.hint }];
    const isRelaxedMistakes = maxMistakes > 3;
    const isStandardMistakes = maxMistakes === 3;
    const isHardcoreMistakes = maxMistakes === 0;

    const renderPreviewCell = (cellIndex: number) => (
        <DifficultyComplexityPreviewCell
            activeCellCount={activeCellCount}
            activeCellOpacity={activeCellOpacity}
            cellIndex={cellIndex}
            isHardcoreMistakes={isHardcoreMistakes}
            isRelaxedMistakes={isRelaxedMistakes}
            isStandardMistakes={isStandardMistakes}
            key={cellIndex}
        />
    );

    return (
        <View style={previewStyles}>
            <View style={previewGridFrameStyles}>
                <View style={styles.previewGrid}>{DifficultyComplexityPreviewCells.map(renderPreviewCell)}</View>
            </View>
            <View style={styles.previewText}>
                <BlackText style={titleStyles}>{selectedDifficultyLabel}</BlackText>
                <BlackText style={subtitleStyles}>{selectedDifficultyDescription}</BlackText>
                {challengeConditions}
            </View>
        </View>
    );
};
