import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../../../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../../../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../../../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../../../@generic/components/page/page.tsx';
import { ThemesScreen } from '../../../screens/components/themes-screen/themes.screen.tsx';

export default function ThemesPage() {
    const { t } = useLingui();

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead isNoIndex />
            <PageHeader title={t`Theme`} />

            <ThemesScreen />
        </Page>
    );
}
