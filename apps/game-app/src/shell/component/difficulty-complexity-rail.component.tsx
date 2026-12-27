import { useLingui } from '@lingui/react/macro';
import { ImpactFeedbackStyle } from 'expo-haptics';
import { useRef } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import { Difficulties } from '../../@generic/constant/difficulties.constant.ts';
import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { i18nIsRightToLeftLocale } from '../../@generic/util/i18n-is-right-to-left-locale.util.ts';
import { useVibration } from '../../preference/hook/use-vibration.hook.ts';
import { useDifficultyComplexityRailGesture } from '../hook/use-difficulty-complexity-rail-gesture.hook.ts';
import { DifficultyComplexitySliderStyles as styles } from '../style/difficulty-complexity-slider.style.ts';

import { DifficultyComplexityRailLabelRow } from './difficulty-complexity-rail-label-row.component.tsx';
import { DifficultyComplexityRailTrack } from './difficulty-complexity-rail-track.component.tsx';

import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { AccessibilityActionEvent } from 'react-native';

const DifficultyComplexitySliderMaxIndex = Difficulties.length - 1;

const DifficultyComplexitySliderTopLabelDifficulties: readonly DifficultyEnum[] = Difficulties.filter(
    (_unusedDifficulty, slotIndex) => slotIndex % 2 === 1
);

const DifficultyComplexitySliderBottomLabelDifficulties: readonly DifficultyEnum[] = Difficulties.filter(
    (_unusedDifficulty, slotIndex) => slotIndex % 2 === 0
);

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
    const optionCount = Difficulties.length;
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
        setSelectedDifficulty(Difficulties[newDifficultyIndex] ?? selectedDifficulty);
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
