import { TimelineEventKindEnum } from '@suuudokuuu/encoder';
import { CurrentRunService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import { router } from 'expo-router';
import { use, useEffect } from 'react';
import { View } from 'react-native';

import { GameContext } from '../../game/context/game.context.tsx';
import { useCurrentRun } from '../../game/hook/use-current-run.hook.ts';
import { useElapsedTime } from '../../game/hook/use-elapsed-time.hook.ts';
import { finishGameOnce } from '../../game/util/finish-game-once.util.ts';
import { getTimelineCellSteps } from '../../game/util/get-timeline-cell-steps.util.ts';
import { ChallengeLossReasonEnum } from '../enum/challenge-loss-reason.enum.ts';
import { ChallengeRaceHudSelectorsEnum } from '../enum/challenge-race-hud-selectors.enum.ts';
import { useChallengeTechniqueEvents } from '../hook/use-challenge-technique-events.hook.ts';
import { ChallengeRaceHudStyles as styles } from '../style/challenge-race-hud.style.ts';
import { getChallengeAwayRanges } from '../util/get-challenge-away-ranges.util.ts';

import { ChallengeRaceBadge } from './challenge-race-badge.component.tsx';
import { ChallengeRaceStatus } from './challenge-race-status.component.tsx';
import { ChallengeRaceTimeline } from './challenge-race-timeline.component.tsx';

export const ChallengeRaceHud = () => {
    const { engine } = use(GameContext);
    const elapsedTime = useElapsedTime();
    const { challengeTime, challengeTimelineEvents, timelineEvents } = useCurrentRun();
    const challengeSteps = getTimelineCellSteps(challengeTimelineEvents);
    const playerSteps = getTimelineCellSteps(timelineEvents);

    const events = useChallengeTechniqueEvents();

    const awayRanges = getChallengeAwayRanges(challengeTimelineEvents, challengeTime);
    const { progress: opponentProgress } = challengeTimelineEvents.reduce(
        (position, event) => {
            const cumulativeTime = position.cumulativeTime + event.ts;
            const hasPlacement = challengeTime > 0 && event.kind === TimelineEventKindEnum.Cell && cumulativeTime <= elapsedTime;

            return {
                cumulativeTime,
                progress: hasPlacement ? Math.min(cumulativeTime / challengeTime, 1) : position.progress
            };
        },
        { cumulativeTime: 0, progress: 0 }
    );
    const hasRivalFinished = challengeTime > 0 && elapsedTime >= challengeTime;
    const playerProgress = challengeSteps.length === 0 ? 0 : playerSteps.length / challengeSteps.length;

    useEffect(() => {
        if (hasRivalFinished) {
            finishGameOnce(
                engine,
                Effect.flatMap(CurrentRunService, currentRunService => currentRunService.finish(false, true)),
                () => router.replace({ pathname: '/challenge-lost', params: { reason: ChallengeLossReasonEnum.Time } })
            );
        }
    }, [engine, hasRivalFinished]);

    return (
        <View style={styles.container} testID={ChallengeRaceHudSelectorsEnum.Root}>
            <View style={styles.card}>
                <View style={styles.header}>
                    <ChallengeRaceStatus opponentProgress={opponentProgress} playerProgress={playerProgress} />
                    <ChallengeRaceBadge elapsedTime={elapsedTime} events={events} />
                </View>
                <ChallengeRaceTimeline
                    awayRanges={awayRanges}
                    events={events}
                    opponentProgress={opponentProgress}
                    playerProgress={playerProgress}
                    totalTime={challengeTime}
                />
            </View>
        </View>
    );
};
