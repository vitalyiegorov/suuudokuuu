import { useLingui } from "@lingui/react/macro";
import { AppButton, useAppLayout } from "@suuudokuuu/ui";
import { use } from "react";
import { View } from "react-native";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { ImportDockStyles as styles } from "../style/import-dock.style.ts";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
  readonly width: number;
  readonly height: number;
  readonly insetBottom: number;
  readonly isPlayDisabled: boolean;
  readonly onPlay: () => void;
}

export const ImportDock = ({
  children,
  width,
  height,
  insetBottom,
  isPlayDisabled,
  onPlay,
}: Props) => {
  const { t } = useLingui();
  const { isCreatingGame } = use(GameContext);

  const isShortScreen = useAppLayout().height < ShortScreenHeightConstant;
  const dockStyles = [styles.dock, { width, height, paddingBottom: insetBottom }];
  const playButtonSize = isShortScreen ? "sm" : "md";

  return (
    <View style={dockStyles}>
      {children}
      <AppButton
        disabled={isPlayDisabled}
        isLoading={isCreatingGame}
        onPress={onPlay}
        size={playButtonSize}
        testID={ImportScreenSelectorsEnum.PlayButton}
        text={t`Play`}
      />
    </View>
  );
};
