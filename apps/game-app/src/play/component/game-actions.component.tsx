import { useLingui } from "@lingui/react/macro";
import { AppIconButton, useAppLayout } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import LucideHouse from "lucide-react-native/icons/house";
import LucidePause from "lucide-react-native/icons/pause";
import LucideSettings from "lucide-react-native/icons/settings";
import { use, useSyncExternalStore } from "react";
import { View } from "react-native";

import { emptyFn } from "@rnw-community/shared";

import { GameContext } from "../../game/context/game.context.ts";
import { useCurrentRunValue } from "../../game/hook/use-current-run-value.hook.ts";
import { gameGetHiddenProps } from "../../game/util/game-get-hidden-props.util.ts";
import { runCurrentRunCommand } from "../../game/util/run-current-run-command.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameScreenSelectorsEnum } from "../enum/game-screen-selectors.enum.ts";
import { GameActionsStyles as styles } from "../style/game-actions.style.ts";

import { ExitIcon } from "./exit-icon.component.tsx";

const NarrowScreenWidth = 360;

interface Props {
  readonly onExit: () => void;
}

export const GameActions = ({ onExit }: Props) => {
  const router = useRouter();
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const { engine } = use(GameContext);
  const isChallengeRun = useCurrentRunValue((currentRun) => currentRun.isChallengeRun);
  const isGameSolved = useSyncExternalStore(engine.subscribe, () => engine.getSnapshot().isWon);

  const isNarrowScreen = useAppLayout().width < NarrowScreenWidth;
  const buttonSize = isNarrowScreen ? "sm" : "md";
  const exitLabel = isChallengeRun ? t`Stop this run` : t`Home`;

  const handlePause = () => {
    const openPauseScreen = () => router.replace("/pause");

    void runCurrentRunCommand((currentRunService) => currentRunService.pause()).then(
      openPauseScreen,
      openPauseScreen,
    );
  };

  const handleOpenSettings = () => {
    void runCurrentRunCommand((currentRunService) => currentRunService.pause(false)).catch(emptyFn);
    router.push("/game-settings");
  };

  return (
    <View style={styles.actions} {...gameGetHiddenProps(isGameSolved)}>
      {isChallengeRun ? null : (
        <AppIconButton
          accessibilityLabel={t`Pause`}
          hitSlop={10}
          icon={LucidePause}
          onPress={handlePause}
          size={buttonSize}
          testID={GameScreenSelectorsEnum.PauseButton}
        />
      )}
      <AppIconButton
        accessibilityLabel={t`Game settings`}
        hitSlop={10}
        icon={LucideSettings}
        onPress={handleOpenSettings}
        size={buttonSize}
        testID={GameScreenSelectorsEnum.SettingsButton}
      />
      <AppIconButton
        accessibilityLabel={exitLabel}
        hitSlop={10}
        onPress={onExit}
        size={buttonSize}
        testID={GameScreenSelectorsEnum.QuitButton}
        {...(!isChallengeRun && { icon: LucideHouse })}
      >
        {isChallengeRun ? <ExitIcon color={theme.colors.surface.raisedText} /> : null}
      </AppIconButton>
    </View>
  );
};
