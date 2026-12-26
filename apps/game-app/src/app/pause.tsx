import { useLingui } from '@lingui/react/macro';

import { isNotEmptyString } from '@rnw-community/shared';

import { DismissToHome } from '../@generic/components/dismiss-to-home/dismiss-to-home.tsx';
import { PageHead } from '../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../@generic/components/page/page.tsx';
import { useCurrentRun } from '../game/query/use-current-run.query.ts';
import { PauseScreen } from '../screens/components/pause-screen/pause.screen.tsx';

export default function PausePage() {
    const { t } = useLingui();
    const isGameStarted = isNotEmptyString(useCurrentRun().sudokuString);

    if (!isGameStarted) {
        return <DismissToHome />;
    }

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead isNoIndex />
            <PageHeader title={t`Game paused`} />

            <PauseScreen />
        </Page>
    );
}
