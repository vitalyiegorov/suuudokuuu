import { ScrollView, View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { HintPanel } from "../../game/component/hint-panel.component.tsx";
import { GameNumpadStyles as numpadStyles } from "../style/game-numpad.style.ts";
import { GameScreenStyles as styles } from "../style/game-screen.style.ts";

import { GameActions } from "./game-actions.component.tsx";
import { GameInputTools } from "./game-input-tools.component.tsx";
import { GameRunHud } from "./game-run-hud.component.tsx";
import { GameStatusBlock } from "./game-status-block.component.tsx";

import type { ReactNode } from "react";
import type { LayoutChangeEvent } from "react-native";

interface Props {
  readonly boardSize: number;
  readonly children: ReactNode;
  readonly controlsTop: number;
  readonly onControlsLayout: (event: LayoutChangeEvent) => void;
  readonly onExit: () => void;
}

export const GameSidePanel = ({
  boardSize,
  children,
  controlsTop,
  onControlsLayout,
  onExit,
}: Props) => (
  <View style={styles.panelArea(boardSize)}>
    <GameStatusBlock />
    <GameRunHud />
    <View onLayout={onControlsLayout} style={styles.panelInputArea}>
      <ScrollView
        contentContainerStyle={numpadStyles.scrollContent}
        showsVerticalScrollIndicator={false}
        style={numpadStyles.scroll}
      >
        {children}
      </ScrollView>
      <GameInputTools />
    </View>
    <GameActions onExit={onExit} />
    {isPositiveNumber(controlsTop) ? (
      <HintPanel availableHeight={boardSize} controlsTop={controlsTop} />
    ) : null}
  </View>
);
