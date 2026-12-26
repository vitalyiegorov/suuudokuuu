import { View } from 'react-native';

import { Difficulties } from '../../@generic/constant/difficulties.constant.ts';
import { HistoryDifficultyMeterStyles as styles } from '../style/history-difficulty-meter.style.ts';

import { HistoryDifficultyMeterBar } from './history-difficulty-meter-bar.component.tsx';

import type { DifficultyEnum } from '@suuudokuuu/generator';

interface Props {
    readonly difficulty: DifficultyEnum;
}

export const HistoryDifficultyMeter = ({ difficulty }: Props) => {
    const filledLevel = Difficulties.indexOf(difficulty);

    return (
        <View importantForAccessibility="no-hide-descendants" style={styles.meter}>
            {Difficulties.map((levelDifficulty, level) => (
                <HistoryDifficultyMeterBar filledLevel={filledLevel} key={levelDifficulty} level={level} />
            ))}
        </View>
    );
};
