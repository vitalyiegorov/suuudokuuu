import { Trans } from '@lingui/react/macro';
import { Text, View } from 'react-native';

import { BlackText } from '../../../../@generic/components/black-text/black-text';
import { useTimerText } from '../../../../@generic/hooks/use-timer-text.hook';
import { ReplayScrubber } from '../../replay-scrubber/replay-scrubber';
import { ReplayControlsStyles as styles } from '../replay-controls.styles';

import type { ChallengeAwayRangeInterface } from '../../../../challenge/interfaces/challenge-away-range.interface';
import type { ReactNode } from 'react';

interface Props {
    readonly awayRanges: ChallengeAwayRangeInterface[];
    readonly children: ReactNode;
    readonly currentStep: number;
    readonly elapsedTime: number;
    readonly onScrubStep: (step: number) => void;
    readonly totalSteps: number;
}

export const ReplayStepCard = ({ awayRanges, children, currentStep, elapsedTime, onScrubStep, totalSteps }: Props) => {
    const elapsedTimeText = useTimerText(elapsedTime);

    return (
        <View style={styles.card}>
            {children}

            <View style={styles.metaRow}>
                <BlackText style={styles.metaText}>
                    <Trans>Move</Trans> <Text style={styles.metaValue}>{currentStep}</Text>/{totalSteps}
                </BlackText>
                <BlackText style={styles.metaText}>
                    <Trans>Step time</Trans> <Text style={styles.metaValue}>{elapsedTimeText}</Text>
                </BlackText>
            </View>

            <ReplayScrubber awayRanges={awayRanges} currentStep={currentStep} onScrubStep={onScrubStep} totalSteps={totalSteps} />
        </View>
    );
};
