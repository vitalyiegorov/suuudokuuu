import { useLingui } from '@lingui/react/macro';
import { View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { useCurrentRun } from '../../../game/query/use-current-run.query.ts';
import { useElapsedTime } from '../../../game/query/use-elapsed-time.query.ts';
import { ChallengeTimelineTickCount } from '../../constants/challenge-timeline-tick-count.constant.ts';
import { getChallengeTapeMarks } from '../../utils/get-challenge-tape-marks.util.ts';
import { getTapeTechniqueEvents } from '../../utils/get-tape-technique-events.util.ts';
import { ChallengeRaceBadge } from '../challenge-race-badge/challenge-race-badge.tsx';
import { ChallengeTimelineTrack } from '../challenge-timeline-track/challenge-timeline-track.tsx';

import { ChallengeRecordHudSelectors } from './challenge-record-hud.selectors.ts';
import { ChallengeRecordHudStyles as styles } from './challenge-record-hud.styles.ts';

const FullProgress = 1;
const BadgeLookaheadSeconds = 1;
const BlinkPeriodSeconds = 2;
const DimDotOpacity = 0.2;

export const ChallengeRecordHud = () => {
    const { t } = useLingui();
    const { theme } = useUnistyles();
    const elapsedTime = useElapsedTime();
    const { timelineEvents } = useCurrentRun();

    const isDotLit = elapsedTime % BlinkPeriodSeconds === 0;
    const dotOpacity = isDotLit ? 1 : DimDotOpacity;
    const dotStyles = [styles.recordDot, { backgroundColor: theme.colors.danger, opacity: dotOpacity }];
    const badgeStyles = [styles.badge, { color: theme.colors.text.primary }];
    const safeElapsedTime = Math.max(Math.trunc(elapsedTime), 0);
    const secondsPerSlot = Math.floor(safeElapsedTime / ChallengeTimelineTickCount);
    const axisTime =
        safeElapsedTime < ChallengeTimelineTickCount ? safeElapsedTime : Math.ceil(safeElapsedTime / secondsPerSlot) * secondsPerSlot;
    const marks = getChallengeTapeMarks(timelineEvents, axisTime, ChallengeTimelineTickCount);
    const techniqueEvents = getTapeTechniqueEvents(timelineEvents);
    const badgeElapsedTime = elapsedTime + BadgeLookaheadSeconds;

    return (
        <View style={styles.container} testID={ChallengeRecordHudSelectors.Root}>
            <View style={styles.header}>
                <View style={dotStyles} />

                <BlackText style={badgeStyles}>{t`Recording`}</BlackText>

                <View style={styles.badgeSlot}>
                    <ChallengeRaceBadge elapsedTime={badgeElapsedTime} events={techniqueEvents} />
                </View>
            </View>

            <ChallengeTimelineTrack marks={marks} progress={FullProgress} />
        </View>
    );
};
