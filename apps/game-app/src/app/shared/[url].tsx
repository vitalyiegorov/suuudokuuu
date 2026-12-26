import { useLingui } from '@lingui/react/macro';
import { useLocalSearchParams } from 'expo-router';

import { PageHeader } from '../../chrome/component/page-header.component.tsx';
import { Page } from '../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { SharedScreen } from '../../screens/components/shared-screen/shared-screen.tsx';

export default function SharedPage() {
    const { t } = useLingui();
    const { url = '' } = useLocalSearchParams<{ url?: string }>();

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHeader title={t`Open shared puzzle?`} />

            <SharedScreen stateString={url} />
        </Page>
    );
}
