import { View } from 'react-native';

import { useCurrentRun } from '../../../../game/hook/use-current-run.hook.ts';
import { useElapsedTime } from '../../../../game/hook/use-elapsed-time.hook.ts';
import { useSettings } from '../../../../preference/hook/use-settings.hook.ts';
import { GameScreenMetrics } from '../game-screen-metrics/game-screen-metrics.tsx';

import { GameStatusBlockStyles as styles } from './game-status-block.styles.ts';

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
