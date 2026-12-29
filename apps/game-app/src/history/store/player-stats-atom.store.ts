import { PlayerStatsService, ReactivityKeyEnum } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";

import { databaseQueryAtom } from "../../storage/util/database-query-atom.util.ts";

export const playerStatsAtom = databaseQueryAtom(
  [ReactivityKeyEnum.PlayerStats],
  Effect.flatMap(PlayerStatsService, (playerStatsService) => playerStatsService.get),
);
