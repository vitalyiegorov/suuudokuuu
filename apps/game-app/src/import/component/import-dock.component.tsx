import { useLingui } from "@lingui/react/macro";
import { AppButton, useAppLayout } from "@suuudokuuu/ui";
import { use } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { useConfirmRunReplacement } from "../../game/hook/use-confirm-run-replacement.hook.ts";
import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { ImportDockStyles as styles } from "../style/import-dock.style.ts";

import { ImportCellPad } from "./import-cell-pad.component.tsx";

import type { useImportAssessment } from "../hook/use-import-assessment.hook.ts";
import type { useImportLayout } from "../hook/use-import-layout.hook.ts";
import type { useImportReview } from "../hook/use-import-review.hook.ts";

interface Props {
  readonly layout: Pick<
    ReturnType<typeof useImportLayout>,
    "controlsWidth" | "dockHeight" | "dockInset" | "padRowCount" | "padRowHeight"
  >;
  readonly review: Pick<ReturnType<typeof useImportReview>, "input" | "puzzleString" | "state">;
  readonly uniqueAssessment: ReturnType<typeof useImportAssessment>["uniqueAssessment"];
}

export const ImportDock = ({ layout, review, uniqueAssessment }: Props) => {
  const { t } = useLingui();
  const { createFromImport, isCreatingGame } = use(GameContext);
  const confirmRunReplacement = useConfirmRunReplacement();
  const { input, puzzleString, state } = review;

  const isShortScreen = useAppLayout().height < ShortScreenHeightConstant;
  const dockStyles = [
    styles.dock,
    { width: layout.controlsWidth, height: layout.dockHeight, paddingBottom: layout.dockInset },
  ];
  const playButtonSize = isShortScreen ? "sm" : "md";
  const isPadDisabled = !isDefined(state.selectedCellIndex);
  const isPlayDisabled = !isDefined(uniqueAssessment) || state.isRecognizing;

  const handlePlay = () => {
    if (isDefined(uniqueAssessment)) {
      confirmRunReplacement(() =>
        createFromImport(puzzleString, uniqueAssessment, state.entryString),
      );
    }
  };

  return (
    <View style={dockStyles}>
      <ImportCellPad
        isDisabled={isPadDisabled}
        onInput={input}
        rowHeight={layout.padRowHeight}
        rowCount={layout.padRowCount}
        width={layout.controlsWidth}
      />
      <AppButton
        disabled={isPlayDisabled}
        isLoading={isCreatingGame}
        onPress={handlePlay}
        size={playButtonSize}
        testID={ImportScreenSelectorsEnum.PlayButton}
        text={t`Play`}
      />
    </View>
  );
};
