import { useLingui } from '@lingui/react/macro';
import { RunPhaseEnum } from '@suuudokuuu/progress';

import { isNotEmptyString } from '@rnw-community/shared';

import { DismissToHome } from '../@generic/components/dismiss-to-home/dismiss-to-home.tsx';
import { PageHead } from '../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges, PageSafeAreaEdges } from '../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../@generic/components/page/page.tsx';
import { useCurrentRun } from '../game/query/use-current-run.query.ts';
import { GameScreen } from '../screens/components/game-screen/game.screen.tsx';
import { PauseScreen } from '../screens/components/pause-screen/pause.screen.tsx';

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
