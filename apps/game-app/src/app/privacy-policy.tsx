import { useLingui } from '@lingui/react/macro';

import { PageHead } from '../chrome/component/page-head.component.tsx';
import { PageHeader } from '../chrome/component/page-header.component.tsx';
import { Page } from '../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { PrivacyPolicyScreen } from '../screens/components/privacy-policy-screen/privacy-policy.screen.tsx';

export default function PrivacyPolicyPage() {
    const { t } = useLingui();
    const description = t`Read the Suuudokuuu privacy policy covering data collection, storage, and your rights.`;

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead description={description} title={t`Privacy Policy — Suuudokuuu`} />
            <PageHeader title={t`Privacy policy`} />

            <PrivacyPolicyScreen />
        </Page>
    );
}
