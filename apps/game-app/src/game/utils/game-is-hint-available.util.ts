import { DifficultyEnum } from '@suuudokuuu/generator';

import type { GameHintAvailabilityInterface } from '../interface/game-hint-availability.interface.ts';

const gatedDifficulties = new Set<DifficultyEnum>([DifficultyEnum.Nightmare, DifficultyEnum.Hell, DifficultyEnum.Infinity]);

export const gameIsHintAvailable = ({
    difficulty,
    isChallengeRun,
    allowHintsOnHardDifficulties
}: GameHintAvailabilityInterface): boolean => {
    if (isChallengeRun) {
        return false;
    }

    return allowHintsOnHardDifficulties || !gatedDifficulties.has(difficulty);
};
