import { useLingui } from '@lingui/react/macro';
import { Redirect, useLocalSearchParams } from 'expo-router';

import { isDifficulty } from '../../../@generic/type-guard/is-difficulty.type-guard.ts';
import { PageHeader } from '../../../chrome/component/page-header.component.tsx';
import { Page } from '../../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { HistoryGamesScreen } from '../../../screens/components/history-games-screen/history-games.screen.tsx';

export default function HistoryGamesPage() {
    const { difficulty } = useLocalSearchParams<{ difficulty: string | string[] }>();

    const { t } = useLingui();

    if (Array.isArray(difficulty) || !isDifficulty(difficulty)) {
        return <Redirect href="/history" />;
    }

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHeader title={t`Games`} />

            <HistoryGamesScreen difficulty={difficulty} />
        </Page>
    );
}
