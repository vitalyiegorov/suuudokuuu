import { Trans } from '@lingui/react/macro';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { use } from 'react';
import { View } from 'react-native';

import { Difficulties } from '../../@generic/constant/difficulties.constant.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DifficultyComplexitySliderInitialIndex } from '../constant/difficulty-complexity-slider-initial-index.constant.ts';
import { DifficultyComplexitySliderStyles as styles } from '../style/difficulty-complexity-slider.style.ts';

import { DifficultyComplexityRail } from './difficulty-complexity-rail.component.tsx';

interface Props {
    readonly difficulty: DifficultyEnum;
    readonly onChange: (difficulty: DifficultyEnum) => void;
}

export const DifficultyComplexitySlider = ({ difficulty, onChange }: Props) => {
    const { theme } = use(ThemeContext);
    const selectedDifficultyIndex = Difficulties.indexOf(difficulty);
    const selectedIndex = selectedDifficultyIndex === -1 ? DifficultyComplexitySliderInitialIndex : selectedDifficultyIndex;
    const selectedDifficulty = Difficulties[selectedIndex] ?? DifficultyEnum.Easy;
    const titleStyles = [styles.title, { color: theme.colors.text.primary }];

    return (
        <View style={styles.panel}>
            <View style={styles.header}>
                <View style={styles.difficultySummary}>
                    <BlackText style={titleStyles}>
                        <Trans>Difficulty</Trans>
                    </BlackText>
                </View>
            </View>

            <DifficultyComplexityRail
                difficulty={difficulty}
                onChange={onChange}
                selectedDifficulty={selectedDifficulty}
                selectedIndex={selectedIndex}
            />
        </View>
    );
};
