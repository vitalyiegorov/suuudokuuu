import { useLingui } from '@lingui/react';
import { View } from 'react-native';

import { i18nIsRightToLeftLocale } from '../../../../@generic/utils/i18n-is-right-to-left-locale.util.ts';
import { DifficultyComplexitySliderDifficulties } from '../constant/difficulty-complexity-slider.constant.ts';
import { DifficultyComplexityRailOption } from '../difficulty-complexity-rail-option/difficulty-complexity-rail-option.tsx';
import { DifficultyComplexitySliderStyles as styles } from '../difficulty-complexity-slider.styles.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { ViewStyle } from 'react-native';

interface Props {
    readonly labelDifficulties: readonly DifficultyEnum[];
    readonly onPressDifficulty: (difficulty: DifficultyEnum) => void;
    readonly selectedDifficulty: DifficultyEnum;
}

const OptionCount = DifficultyComplexitySliderDifficulties.length;
const LastOptionIndex = OptionCount - 1;

const getLabelSlotStyle = (difficulty: DifficultyEnum, isRightToLeft: boolean): ViewStyle => {
    const index = DifficultyComplexitySliderDifficulties.indexOf(difficulty);
    const visualIndex = isRightToLeft ? LastOptionIndex - index : index;
    const slotStyle: ViewStyle = {
        justifyContent: 'center',
        position: 'absolute',
        width: `${(2 / OptionCount) * 100}%`,
        ...(index % 2 === 1 ? { bottom: 0 } : { top: 0 })
    };

    if (visualIndex === 0) {
        return { ...slotStyle, alignItems: 'flex-start', left: 0 };
    }

    if (visualIndex === LastOptionIndex) {
        return { ...slotStyle, alignItems: 'flex-end', right: 0 };
    }

    return {
        ...slotStyle,
        alignItems: 'center',
        left: `${((visualIndex + 0.5) / OptionCount) * 100}%`,
        transform: [{ translateX: '-50%' }]
    };
};

export const DifficultyComplexityRailLabelRow = ({ labelDifficulties, onPressDifficulty, selectedDifficulty }: Props) => {
    const { i18n } = useLingui();
    const isRightToLeft = i18nIsRightToLeftLocale(i18n.locale);
    const handlePress = (difficulty: DifficultyEnum) => () => {
        onPressDifficulty(difficulty);
    };

    return (
        <View style={styles.labelRow}>
            {labelDifficulties.map(difficulty => (
                <DifficultyComplexityRailOption
                    difficulty={difficulty}
                    key={difficulty}
                    onPress={handlePress(difficulty)}
                    selectedDifficulty={selectedDifficulty}
                    style={getLabelSlotStyle(difficulty, isRightToLeft)}
                />
            ))}
        </View>
    );
};
