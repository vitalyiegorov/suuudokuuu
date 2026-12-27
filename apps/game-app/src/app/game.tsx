import { useLingui } from '@lingui/react/macro';
import { RunPhaseEnum } from '@suuudokuuu/progress';

import { isNotEmptyString } from '@rnw-community/shared';

import { PageHead } from '../chrome/component/page-head.component.tsx';
import { PageHeader } from '../chrome/component/page-header.component.tsx';
import { Page } from '../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { PageSafeAreaEdges } from '../chrome/constant/page-safe-area-edges.constant.ts';
import { useCurrentRun } from '../game/hook/use-current-run.hook.ts';
import { GameScreen } from '../play/screen/game.screen.tsx';
import { PauseScreen } from '../play/screen/pause.screen.tsx';
import { DismissToHome } from '../shell/component/dismiss-to-home.component.tsx';

export default function GamePage() {
    const { t } = useLingui();
    const { phase, sudokuString } = useCurrentRun();
    const shouldShowPauseScreen = phase === RunPhaseEnum.PAUSED;
    const isGameStarted = isNotEmptyString(sudokuString);
    const title = shouldShowPauseScreen ? t`Game paused` : t`Be wise, be smart, be quick...`;
    const description = t`Solve a Sudoku puzzle online with hints, notes, and mistake tracking.`;
    const pageEdges = shouldShowPauseScreen ? PageHorizontalSafeAreaEdges : PageSafeAreaEdges;

    if (!isGameStarted) {
        return <DismissToHome />;
    }

    return (
        <Page edges={pageEdges}>
            <PageHead description={description} title={t`Play Sudoku — Suuudokuuu`} />
            <PageHeader title={title} />

            {shouldShowPauseScreen ? <PauseScreen /> : <GameScreen />}
        </Page>
    );
}
