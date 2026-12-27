import { useLingui } from '@lingui/react/macro';
import { use } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import { isPositiveNumber } from '@rnw-community/shared';

import { ChallengeAwayBands } from '../../challenge/component/challenge-away-bands.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ReplayScrubberSelectorsEnum } from '../enum/replay-scrubber-selectors.enum.ts';
import { useReplayScrubberGesture } from '../hook/use-replay-scrubber-gesture.hook.ts';
import { ReplayScrubberStyles as styles } from '../style/replay-scrubber.style.ts';

import type { ChallengeAwayRangeInterface } from '../../challenge/interface/challenge-away-range.interface.ts';
import type { AccessibilityActionEvent } from 'react-native';

const replayGetStepProgress = (currentStep: number, totalSteps: number): number => {
    if (!isPositiveNumber(totalSteps)) {
        return 0;
    }

    const lowerBoundedStep = Math.max(currentStep, 0);
    const boundedStep = Math.min(lowerBoundedStep, totalSteps);

    return boundedStep / totalSteps;
};

interface Props {
    readonly awayRanges: ChallengeAwayRangeInterface[];
    readonly currentStep: number;
    readonly onScrubStep: (step: number) => void;
    readonly totalSteps: number;
}

export const ReplayScrubber = ({ awayRanges, currentStep, onScrubStep, totalSteps }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const { handleRailLayout, scrubberGesture } = useReplayScrubberGesture({ onScrubStep, totalSteps });

    const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
        if (event.nativeEvent.actionName === 'increment') {
            onScrubStep(Math.min(currentStep + 1, totalSteps));
        }

        if (event.nativeEvent.actionName === 'decrement') {
            onScrubStep(Math.max(currentStep - 1, 0));
        }
    };

    const stepProgress = replayGetStepProgress(currentStep, totalSteps);
    const stepProgressPercent: `${number}%` = `${stepProgress * 100}%`;
    const railStyles = [styles.rail, { backgroundColor: theme.colors.overlayLight }];
    const fillStyles = [styles.fill, { backgroundColor: theme.colors.ink, width: stepProgressPercent }];
    const thumbStyles = [styles.thumb, { backgroundColor: theme.colors.background, left: stepProgressPercent }];
    const thumbCoreStyles = [styles.thumbCore, { backgroundColor: theme.colors.ink }];
    const accessibilityActions = [{ name: 'increment' }, { name: 'decrement' }];

    return (
        <GestureDetector gesture={scrubberGesture}>
            <View
                accessibilityActions={accessibilityActions}
                accessibilityLabel={t`Replay progress`}
                accessibilityRole="adjustable"
                accessible
                aria-valuemax={totalSteps}
                aria-valuemin={0}
                aria-valuenow={currentStep}
                onAccessibilityAction={handleAccessibilityAction}
                style={styles.hitArea}
                testID={ReplayScrubberSelectorsEnum.Root}
            >
                <View style={railStyles} />
                <View onLayout={handleRailLayout} style={styles.track}>
                    <View style={fillStyles} />
                    <ChallengeAwayBands ranges={awayRanges} variant="default" />
                    <View style={thumbStyles}>
                        <View style={thumbCoreStyles} />
                    </View>
                </View>
            </View>
        </GestureDetector>
    );
};
