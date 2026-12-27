import { useLingui } from '@lingui/react/macro';

import { PageHeader } from '../../chrome/component/page-header.component.tsx';
import { Page } from '../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { SettingsScreen } from '../screen/settings.screen.tsx';

export const SettingsPageContent = () => {
    const { t } = useLingui();

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHeader title={t`Settings`} />

            <SettingsScreen />
        </Page>
    );
};
