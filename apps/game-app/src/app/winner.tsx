import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../chrome/component/page-head.component.tsx';
import { PageHeader } from '../chrome/component/page-header.component.tsx';
import { Page } from '../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { WinnerScreen } from '../screens/components/winner-screen/winner.screen.tsx';

export default function WinnerPage() {
    const { t } = useLingui();

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead isNoIndex />
            <PageHeader title={t`Winners-winner, chicken dinner!`} />

            <WinnerScreen />
        </Page>
    );
}
