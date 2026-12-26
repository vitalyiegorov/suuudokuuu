import { View } from 'react-native';

import { ChallengeRunStats } from '../challenge-run-stats/challenge-run-stats.tsx';
import { ChallengeRunTape } from '../challenge-run-tape/challenge-run-tape.tsx';

import { ChallengeRunSummarySelectors } from './challenge-run-summary.selectors.ts';
import { ChallengeRunSummaryStyles as styles } from './challenge-run-summary.styles.ts';

import type { ChallengeRunSummaryInterface } from '../../interfaces/challenge-run-summary.interface.ts';

interface Props {
    readonly label: string;
    readonly summary: ChallengeRunSummaryInterface;
    readonly testID?: string;
    readonly totalTime: number;
}

export const ChallengeRunSummary = ({ label, summary, testID = ChallengeRunSummarySelectors.Root, totalTime }: Props) => {
    const { awayRanges, techniqueEvents } = summary;

    return (
        <View style={styles.container} testID={testID}>
            <ChallengeRunTape awayRanges={awayRanges} events={techniqueEvents} label={label} totalTime={totalTime} />

            <ChallengeRunStats summary={summary} />
        </View>
    );
};
