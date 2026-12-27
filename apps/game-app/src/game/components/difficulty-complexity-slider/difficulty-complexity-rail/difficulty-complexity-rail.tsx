import { useLingui } from '@lingui/react/macro';
import { ImpactFeedbackStyle } from 'expo-haptics';
import { useRef } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import { useVibration } from '../../../../@generic/hooks/use-vibration.hook.ts';
import { getDifficultyMessage } from '../../../../@generic/utils/get-difficulty-message.util.ts';
import { i18nIsRightToLeftLocale } from '../../../../@generic/utils/i18n-is-right-to-left-locale.util.ts';
import {
    DifficultyComplexitySliderBottomLabelDifficulties,
    DifficultyComplexitySliderDifficulties,
    DifficultyComplexitySliderMaxIndex,
    DifficultyComplexitySliderTopLabelDifficulties
} from '../constant/difficulty-complexity-slider.constant.ts';
import { DifficultyComplexityRailLabelRow } from '../difficulty-complexity-rail-label-row/difficulty-complexity-rail-label-row.tsx';
import { DifficultyComplexityRailTrack } from '../difficulty-complexity-rail-track/difficulty-complexity-rail-track.tsx';
import { DifficultyComplexitySliderStyles as styles } from '../difficulty-complexity-slider.styles.ts';

import { useDifficultyComplexityRailGesture } from './hooks/use-difficulty-complexity-rail-gesture.hook.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { AccessibilityActionEvent } from 'react-native';

interface Props {
    readonly difficulty: DifficultyEnum;
    readonly onChange: (difficulty: DifficultyEnum) => void;
    readonly selectedDifficulty: DifficultyEnum;
    readonly selectedIndex: number;
}

export const DifficultyComplexityRail = (props: Props) => {
    const { difficulty, onChange, selectedDifficulty, selectedIndex } = props;
    const { i18n, t } = useLingui();
    const [, hapticImpact] = useVibration();
    const requestedDifficultyRef = useRef(difficulty);
    const optionCount = DifficultyComplexitySliderDifficulties.length;
    const isRightToLeft = i18nIsRightToLeftLocale(i18n.locale);
    const difficultyStopFraction = (selectedIndex + 0.5) / optionCount;

    const setSelectedDifficulty = (newDifficulty: DifficultyEnum) => {
        if (newDifficulty !== requestedDifficultyRef.current) {
            hapticImpact(ImpactFeedbackStyle.Light);
        }

        if (newDifficulty !== requestedDifficultyRef.current || newDifficulty !== difficulty) {
            requestedDifficultyRef.current = newDifficulty;
            onChange(newDifficulty);
        }
    };

    const commitDifficultyIndex = (newDifficultyIndex: number) => {
        setSelectedDifficulty(DifficultyComplexitySliderDifficulties[newDifficultyIndex] ?? selectedDifficulty);
    };

    const { difficultyProgressValue, handleRailLayout, railGesture, railWidth } = useDifficultyComplexityRailGesture({
        difficultyStopFraction,
        isRightToLeft,
        maxDifficultyIndex: DifficultyComplexitySliderMaxIndex,
        onCommitDifficultyIndex: commitDifficultyIndex,
        optionCount
    });

    const currentDifficultyLabel = t(getDifficultyMessage(selectedDifficulty));
    const railAccessibilityValue = { max: DifficultyComplexitySliderMaxIndex, min: 0, now: selectedIndex, text: currentDifficultyLabel };
    const railAccessibilityActions = [{ name: 'increment' }, { name: 'decrement' }];

    const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
        if (event.nativeEvent.actionName === 'increment') {
            commitDifficultyIndex(Math.min(selectedIndex + 1, DifficultyComplexitySliderMaxIndex));
        }

        if (event.nativeEvent.actionName === 'decrement') {
            commitDifficultyIndex(Math.max(selectedIndex - 1, 0));
        }
    };

    return (
        <View style={styles.sliderWrap}>
            <DifficultyComplexityRailLabelRow
                labelDifficulties={DifficultyComplexitySliderTopLabelDifficulties}
                onPressDifficulty={setSelectedDifficulty}
                selectedDifficulty={selectedDifficulty}
            />

            <GestureDetector gesture={railGesture}>
                <View
                    accessibilityActions={railAccessibilityActions}
                    accessibilityLabel={t`Difficulty`}
                    accessibilityRole="adjustable"
                    accessibilityValue={railAccessibilityValue}
                    aria-valuemax={DifficultyComplexitySliderMaxIndex}
                    aria-valuemin={0}
                    aria-valuenow={selectedIndex}
                    aria-valuetext={currentDifficultyLabel}
                    accessible
                    onAccessibilityAction={handleAccessibilityAction}
                    onLayout={handleRailLayout}
                    style={styles.sliderRail}
                >
                    <DifficultyComplexityRailTrack
                        difficultyProgressValue={difficultyProgressValue}
                        isRightToLeft={isRightToLeft}
                        railWidth={railWidth}
                    />
                </View>
            </GestureDetector>

            <DifficultyComplexityRailLabelRow
                labelDifficulties={DifficultyComplexitySliderBottomLabelDifficulties}
                onPressDifficulty={setSelectedDifficulty}
                selectedDifficulty={selectedDifficulty}
            />
        </View>
    );
};
