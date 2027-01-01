import { useLingui } from "@lingui/react/macro";
import { useIsFocused } from "expo-router";
import { use } from "react";

import { KeyboardInput } from "../component/keyboard-input.component.tsx";
import { GameContext } from "../context/game.context.ts";
import { gameGetHistoryControls } from "../util/game-get-history-controls.util.ts";

import { useCanMarkCells } from "./use-can-mark-cells.hook.ts";
import { useCanUseHint } from "./use-can-use-hint.hook.ts";
import { useCanUseHistory } from "./use-can-use-history.hook.ts";
import { useCurrentRunValue } from "./use-current-run-value.hook.ts";
import { useKeyActions } from "./use-key-actions.hook.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { CellInterface } from "@suuudokuuu/generator";
import type { KeyShortcutInterface } from "../interface/key-shortcut.interface.ts";
import type { KeyStrokeInterface } from "../interface/key-stroke.interface.ts";

export const useKeyboardControls = (
  onSelectCell: OnEventFn<CellInterface | undefined>,
  onSelectValue: OnEventFn<number>,
  onExit: OnEventFn<void>,
) => {
  const { t } = useLingui();
  const { engine } = use(GameContext);
  const isFocused = useIsFocused();
  const canMarkCells = useCanMarkCells();
  const canUseHint = useCanUseHint();
  const canUseHistory = useCanUseHistory();
  const canPause = useCurrentRunValue(({ isChallengeRun }) => !isChallengeRun);
  const canToggleAutoCandidates = useCurrentRunValue(({ maxMistakes }) => maxMistakes > 0);
  const findKeyAction = useKeyActions(onSelectCell, onSelectValue, onExit);

  const shortcuts: readonly KeyShortcutInterface[] = [
    ...(canUseHint ? [{ code: "KeyH", title: t`Hint` }] : []),
    { code: "KeyN", title: t`Notes mode` },
    ...(canToggleAutoCandidates ? [{ code: "KeyA", title: t`Show all candidates` }] : []),
    ...(canMarkCells ? [{ code: "KeyC", title: t`Color marks` }] : []),
    ...(canPause ? [{ code: "KeyP", title: t`Pause` }] : []),
    ...(canUseHistory
      ? [
          { code: "KeyZ", metaKey: true, title: t`Undo` },
          { code: "KeyZ", metaKey: true, shiftKey: true, title: t`Redo` },
        ]
      : []),
  ];

  const handleKeyPress = (stroke: KeyStrokeInterface, isHistoryKey: boolean) => {
    if (!isHistoryKey) {
      findKeyAction(stroke)?.();
    } else if (canUseHistory) {
      const { handleUndo, handleRedo } = gameGetHistoryControls(engine);
      const applyHistoryStep = stroke.shiftKey ? handleRedo : handleUndo;

      applyHistoryStep();
    }
  };

  return <KeyboardInput active={isFocused} onKeyPress={handleKeyPress} shortcuts={shortcuts} />;
};
