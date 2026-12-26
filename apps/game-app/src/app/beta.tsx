import { useLingui } from '@lingui/react/macro';

import { PageHeader } from '../chrome/component/page-header.component.tsx';
import { Page } from '../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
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
