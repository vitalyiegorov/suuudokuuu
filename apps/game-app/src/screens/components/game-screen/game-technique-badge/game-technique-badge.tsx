import { View } from 'react-native';

import { ChallengeRaceBadge } from '../../../../challenge/components/challenge-race-badge/challenge-race-badge.tsx';
import { getTapeTechniqueEvents } from '../../../../challenge/utils/get-tape-technique-events.util.ts';
import { useCurrentRun } from '../../../../game/hook/use-current-run.hook.ts';
import { useElapsedTime } from '../../../../game/hook/use-elapsed-time.hook.ts';

import { GameTechniqueBadgeStyles as styles } from './game-technique-badge.styles.ts';

const BadgeLookaheadSeconds = 1;

export const GameTechniqueBadge = () => {
    const elapsedTime = useElapsedTime();
    const { timelineEvents } = useCurrentRun();

    const badgeElapsedTime = elapsedTime + BadgeLookaheadSeconds;
    const techniqueEvents = getTapeTechniqueEvents(timelineEvents);

    return (
        <View style={styles.container}>
            <ChallengeRaceBadge elapsedTime={badgeElapsedTime} events={techniqueEvents} />
        </View>
    );
};
