import { CompletedGameService, ReactivityKeyEnum } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';

import { databaseQueryAtom } from '../../storage/util/database-query-atom.util.ts';

export const completedGamesAtom = databaseQueryAtom(
    [ReactivityKeyEnum.CompletedGames],
    Effect.flatMap(CompletedGameService, completedGameService => completedGameService.findAll)
);
