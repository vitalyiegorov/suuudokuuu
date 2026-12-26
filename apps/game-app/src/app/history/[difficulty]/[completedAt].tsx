import { Redirect, useLocalSearchParams } from 'expo-router';

import { isDifficulty } from '../../../@generic/type-guard/is-difficulty.type-guard.ts';
import { Page } from '../../../chrome/component/page.component.tsx';
import { ReplayScreen } from '../../../screens/components/replay-screen/replay.screen.tsx';

export default function ReplayGamePage() {
    const { difficulty = '', completedAt = '' } = useLocalSearchParams<{ difficulty?: string; completedAt?: string }>();

    const completedAtNumber = parseInt(completedAt, 10);

    if (!isDifficulty(difficulty) || isNaN(completedAtNumber)) {
        return <Redirect href="/history" />;
    }

    return (
        <Page>
            <ReplayScreen completedAt={completedAtNumber} difficulty={difficulty} />
        </Page>
    );
}
