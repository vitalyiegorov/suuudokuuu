import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";

import { GameMarkPad } from "./game-mark-pad.component.tsx";
import { GameNumpad } from "./game-numpad.component.tsx";

import type { ComponentProps } from "react";

interface Props extends ComponentProps<typeof GameNumpad> {}

export const GameInputPad = (props: Props) => {
  const { isMarkMode } = useGameSnapshot();

  return isMarkMode ? <GameMarkPad /> : <GameNumpad {...props} />;
};
