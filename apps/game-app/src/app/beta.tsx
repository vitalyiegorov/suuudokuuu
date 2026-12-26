import { useLingui } from '@lingui/react/macro';

import { PageHeader } from '../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../@generic/components/page/page.tsx';
import { BetaScreen } from '../screens/components/beta-screen/beta.screen.tsx';

export default function BetaPage() {
    const { t } = useLingui();

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHeader title={t`Development builds`} />

            <BetaScreen />
        </Page>
    );
}
