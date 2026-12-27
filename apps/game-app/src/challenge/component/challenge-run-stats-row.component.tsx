import { View } from 'react-native';

import { ChallengeRunStatsStyles as styles } from '../style/challenge-run-stats.style.ts';

import type { ReactNode } from 'react';

interface Props {
    readonly columnCount: number;
    readonly tiles: readonly ReactNode[];
}

export const ChallengeRunStatsRow = ({ columnCount, tiles }: Props) => (
    <View style={styles.row}>
        {tiles}
        {Array.from({ length: columnCount - tiles.length }, (_unused, spacerIndex) => (
            <View key={`spacer-${spacerIndex}`} style={styles.spacer} />
        ))}
    </View>
);
