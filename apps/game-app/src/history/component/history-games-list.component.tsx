import { useLingui } from "@lingui/react/macro";
import { AppStatus } from "@suuudokuuu/ui";
import { View } from "react-native";

import { HistoryGamesListStyles as styles } from "../style/history-games-list.style.ts";

import { CompletedGameItem } from "./completed-game-item.component.tsx";

import type { CompletedGameType } from "@suuudokuuu/progress";

interface Props {
  readonly games: readonly CompletedGameType[];
}

export const HistoryGamesList = ({ games }: Props) => {
  const { t } = useLingui();

  if (games.length === 0) {
    return (
      <AppStatus
        description={t`Completed games will be ready for replay.`}
        title={t`No games yet`}
      />
    );
  }

  return (
    <View style={styles.container}>
      {games.map((game) => (
        <CompletedGameItem game={game} key={`${game.difficulty}-${game.completedAt}`} />
      ))}
    </View>
  );
};
