import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../../chrome/component/page-head.component.tsx';
import { PageHeader } from '../../chrome/component/page-header.component.tsx';
import { Page } from '../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { HistoryScreen } from '../../screens/components/history-screen/history.screen.tsx';

export default function HistoryPage() {
    const { t } = useLingui();
    const description = t`Track your solved Sudoku puzzles, best times, and scores across every difficulty.`;

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead description={description} title={t`Your Sudoku Stats — Suuudokuuu`} />
            <PageHeader title={t`Stats`} />

            <HistoryScreen />
        </Page>
    );
}
