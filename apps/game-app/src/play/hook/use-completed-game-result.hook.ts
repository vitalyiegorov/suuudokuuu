import { useLingui } from '@lingui/react/macro';
import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';

import { isDefined, isNotEmptyString } from '@rnw-community/shared';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { getMistakesTypeText } from '../../@generic/util/get-mistakes-type-text.util.ts';
import { useResetGame } from '../../game/hook/use-reset-game.hook.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';

import type { GameSetupInterface } from '../../game/interface/game-setup.interface.ts';
import type { CurrentRunType } from '@suuudokuuu/progress';

interface CompletedGameResultPending {
    readonly kind: 'pending';
}

interface CompletedGameResultRedirect {
    readonly kind: 'redirect';
}

interface CompletedGameResultReady {
    readonly difficultyText: string;
    readonly gameState: CurrentRunType;
    readonly isCalmMode: boolean;
    readonly kind: 'ready';
    readonly mistakesTypeText: string;
    readonly retrySetup: GameSetupInterface;
    readonly sudoku: Sudoku;
    readonly timeText: string;
}

type CompletedGameResult = CompletedGameResultPending | CompletedGameResultReady | CompletedGameResultRedirect;

export const useCompletedGameResult = (): CompletedGameResult => {
    const { t } = useLingui();
    const gameState = useResetGame();
    const isCalmMode = useSettings().calmMode;
    const timeText = useTimerText(gameState?.elapsedTime ?? 0);

    if (!isDefined(gameState)) {
        return { kind: 'pending' };
    }

    if (!isNotEmptyString(gameState.sudokuString)) {
        return { kind: 'redirect' };
    }

    try {
        const sudoku = Sudoku.fromString(gameState.sudokuString, defaultSudokuConfig);
        const retrySetup: GameSetupInterface = {
            difficulty: gameState.difficulty,
            isChallengeRun: gameState.isChallengeRun,
            maxMistakes: gameState.maxMistakes
        };
        const difficultyText = t(getDifficultyMessage(retrySetup.difficulty));
        const mistakesTypeText = t(getMistakesTypeText(retrySetup.maxMistakes));

        return { difficultyText, gameState, isCalmMode, kind: 'ready', mistakesTypeText, retrySetup, sudoku, timeText };
    } catch {
        return { kind: 'redirect' };
    }
};
