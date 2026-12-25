import { View } from 'react-native';

import { useCurrentRun } from '../../../../game/query/use-current-run.query';
import { useElapsedTime } from '../../../../game/query/use-elapsed-time.query';
import { useSettings } from '../../../../settings/query/use-settings.query';
import { GameScreenMetrics } from '../game-screen-metrics/game-screen-metrics';

import { GameStatusBlockStyles as styles } from './game-status-block.styles';

export const GameStatusBlock = () => {
    const { maxMistakes, mistakes, score } = useCurrentRun();
    const elapsedTime = useElapsedTime();
    const { hasTimer } = useSettings();

    const maxMistakesReached = mistakes >= maxMistakes;

    return (
        <View style={styles.statusBlock}>
            <GameScreenMetrics
                elapsedTime={elapsedTime}
                hasTimer={hasTimer}
                maxMistakes={maxMistakes}
                maxMistakesReached={maxMistakesReached}
                mistakes={mistakes}
                score={score}
            />
        </View>
    );
};
