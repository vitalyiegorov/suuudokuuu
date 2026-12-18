import { useLingui } from '@lingui/react/macro';
import { RunPhaseEnum } from '@suuudokuuu/progress';
import { Redirect } from 'expo-router';

import { isNotEmptyString } from '@rnw-community/shared';

import { PageHead } from '../@generic/components/page-head/page-head';
import { PageHeader } from '../@generic/components/page-header/page-header';
import { PageHorizontalSafeAreaEdges, PageSafeAreaEdges } from '../@generic/components/page/constant/page-safe-area-edges.constant';
import { Page } from '../@generic/components/page/page';
import { HomeHrefConstant } from '../@generic/constants/home-href.constant';
import { useCurrentRun } from '../game/query/use-current-run.query';
import { GameScreen } from '../screens/components/game-screen/game.screen';
import { PauseScreen } from '../screens/components/pause-screen/pause.screen';

export default function GamePage() {
    const { t } = useLingui();
    const { phase, sudokuString } = useCurrentRun();
    const shouldShowPauseScreen = phase === RunPhaseEnum.PAUSED;
    const isGameStarted = isNotEmptyString(sudokuString);
    const title = shouldShowPauseScreen ? t`Game paused` : t`Be wise, be smart, be quick...`;
    const description = t`Solve a Sudoku puzzle online with hints, notes, and mistake tracking.`;
    const pageEdges = shouldShowPauseScreen ? PageHorizontalSafeAreaEdges : PageSafeAreaEdges;

    if (!isGameStarted) {
        return <Redirect href={HomeHrefConstant} />;
    }

    return (
        <Page edges={pageEdges}>
            <PageHead description={description} title={t`Play Sudoku — Suuudokuuu`} />
            <PageHeader title={title} />

            {shouldShowPauseScreen ? <PauseScreen /> : <GameScreen />}
        </Page>
    );
}
