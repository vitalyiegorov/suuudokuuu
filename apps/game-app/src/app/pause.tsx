import { useLingui } from '@lingui/react/macro';

import { isNotEmptyString } from '@rnw-community/shared';

import { DismissToHome } from '../@generic/components/dismiss-to-home/dismiss-to-home.tsx';
import { PageHead } from '../chrome/component/page-head.component.tsx';
import { PageHeader } from '../chrome/component/page-header.component.tsx';
import { Page } from '../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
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
