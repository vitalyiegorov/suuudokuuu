import { useLingui } from '@lingui/react/macro';
import { use } from 'react';
import { View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';

import { ChallengeAwayBands } from '../../../challenge/components/challenge-away-bands/challenge-away-bands.tsx';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { replayGetStepProgress } from '../../utils/replay-get-step-progress.util.ts';

import { useReplayScrubberGesture } from './hooks/use-replay-scrubber-gesture.hook.ts';
import { ReplayScrubberSelectors } from './replay-scrubber.selectors.ts';
import { ReplayScrubberStyles as styles } from './replay-scrubber.styles.ts';

import type { ChallengeAwayRangeInterface } from '../../../challenge/interfaces/challenge-away-range.interface.ts';
import type { AccessibilityActionEvent } from 'react-native';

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
                testID={ReplayScrubberSelectors.Root}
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
