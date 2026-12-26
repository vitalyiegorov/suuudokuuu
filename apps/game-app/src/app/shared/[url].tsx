import { useLingui } from '@lingui/react/macro';
import { useLocalSearchParams } from 'expo-router';

import { PageHeader } from '../../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../../@generic/components/page/page.tsx';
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
