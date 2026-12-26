import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../chrome/component/page-head.component.tsx';
import { PageHeader } from '../chrome/component/page-header.component.tsx';
import { Page } from '../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { ScoringScreen } from '../scoring/components/scoring.screen.tsx';

export default function ScoringPage() {
    const { t } = useLingui();

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead isNoIndex />
            <PageHeader title={t`How scoring works`} />

            <ScoringScreen />
        </Page>
    );
}
