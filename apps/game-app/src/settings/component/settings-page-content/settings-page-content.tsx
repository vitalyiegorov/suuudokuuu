import { useLingui } from '@lingui/react/macro';

import { PageHeader } from '../../../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../../../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../../../@generic/components/page/page.tsx';
import { SettingsScreen } from '../../../screens/components/settings-screen/settings.screen.tsx';

export const SettingsPageContent = () => {
    const { t } = useLingui();

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHeader title={t`Settings`} />

            <SettingsScreen />
        </Page>
    );
};
