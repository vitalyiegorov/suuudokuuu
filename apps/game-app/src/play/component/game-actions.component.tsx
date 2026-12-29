import { useLingui } from "@lingui/react/macro";
import { useAppLayout } from "@suuudokuuu/ui";
import { useRouter } from "expo-router";
import LucideHouse from "lucide-react-native/icons/house";
import LucidePause from "lucide-react-native/icons/pause";
import LucideSettings from "lucide-react-native/icons/settings";
import { use, useSyncExternalStore } from "react";
import { View } from "react-native";

import { emptyFn } from "@rnw-community/shared";

import { NarrowScreenWidthConstant } from "../../@generic/constant/narrow-screen-width.constant.ts";
import { AppIconButton } from "../../chrome/component/app-icon-button.component.tsx";
import { HiddenFromAccessibilityPropsConstant } from "../../game/constant/hidden-from-accessibility-props.constant.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { useCurrentRunValue } from "../../game/hook/use-current-run-value.hook.ts";
import { runCurrentRunCommand } from "../../game/util/run-current-run-command.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameScreenSelectorsEnum } from "../enum/game-screen-selectors.enum.ts";
import { GameActionsStyles as styles } from "../style/game-actions.style.ts";

import { ExitIcon } from "./exit-icon.component.tsx";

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

  const isNarrowScreen = useAppLayout().width < NarrowScreenWidthConstant;
  const buttonStyle = isNarrowScreen ? styles.narrowButton : null;
  const iconColor = theme.colors.surface.raisedText;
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
    <View style={styles.actions} {...(isGameSolved && HiddenFromAccessibilityPropsConstant)}>
      {isChallengeRun ? null : (
        <AppIconButton
          accessibilityLabel={t`Pause`}
          hitSlop={10}
          onPress={handlePause}
          style={buttonStyle}
          testID={GameScreenSelectorsEnum.PauseButton}
          variant="inverted"
        >
          <LucidePause color={iconColor} />
        </AppIconButton>
      )}
      <AppIconButton
        accessibilityLabel={t`Game settings`}
        hitSlop={10}
        onPress={handleOpenSettings}
        style={buttonStyle}
        testID={GameScreenSelectorsEnum.SettingsButton}
        variant="inverted"
      >
        <LucideSettings color={iconColor} />
      </AppIconButton>
      <AppIconButton
        accessibilityLabel={exitLabel}
        hitSlop={10}
        onPress={onExit}
        style={buttonStyle}
        testID={GameScreenSelectorsEnum.QuitButton}
        variant="inverted"
      >
        {isChallengeRun ? <ExitIcon color={iconColor} /> : <LucideHouse color={iconColor} />}
      </AppIconButton>
    </View>
  );
};
