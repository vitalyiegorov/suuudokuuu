import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../@generic/components/page/page.tsx';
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
