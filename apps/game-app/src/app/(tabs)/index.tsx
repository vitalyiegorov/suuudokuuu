import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../../@generic/components/page/page.tsx';
import { HomeScreen } from '../../screens/components/home-screen/home.screen.tsx';

export default function HomePage() {
    const { t } = useLingui();
    const description = t`Play free Sudoku online with seven difficulty levels, hints, and no ads. Fast, distraction-free puzzles in your browser.`;

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead description={description} title={t`Suuudokuuu — Free Online Sudoku, No Ads`} />
            <PageHeader title={t`Play`} />

            <HomeScreen />
        </Page>
    );
}
