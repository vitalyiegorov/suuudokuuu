import { useAtomValue } from '@effect/atom-react/Hooks';
import { CompletedGameService, ReactivityKeyEnum } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as AsyncResult from 'effect/reactivity/AsyncResult';

import { databaseQueryAtom } from '../../@generic/utils/database-query-atom.util.ts';

export const completedGamesAtom = databaseQueryAtom(
    [ReactivityKeyEnum.CompletedGames],
    Effect.flatMap(CompletedGameService, completedGameService => completedGameService.findAll)
);

export const useCompletedGames = () => AsyncResult.getOrElse(useAtomValue(completedGamesAtom), () => []);
