import { useLingui } from "@lingui/react/macro";
import { defaultSudokuConfig } from "@suuudokuuu/generator";
import { use } from "react";
import { Pressable, View } from "react-native";
import { interpolateColor } from "react-native-reanimated";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { CellStyles as cellStyles } from "../../game/style/cell.style.ts";
import { gameGetCellAccessibilityLabel } from "../../game/util/game-get-cell-accessibility-label.util.ts";
import { gameGetCellCornerRadius } from "../../game/util/game-get-cell-corner-radius.util.ts";
import { gameGetCellGap } from "../../game/util/game-get-cell-gap.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ImportCellToneEnum } from "../enum/import-cell-tone.enum.ts";
import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { ImportBoardCellStyles as styles } from "../style/import-board-cell.style.ts";

import { ImportBoardDigit } from "./import-board-digit.component.tsx";

import type { CellInterface } from "@suuudokuuu/generator";

const conflictTintAlpha = 0.12;
const accentForegroundBlend = 0.25;

interface Props {
  readonly tone: ImportCellToneEnum;
  readonly cell: CellInterface;
  readonly cellSize: number;
  readonly cellMargin: number;
  readonly isSelected: boolean;
  readonly onSelect: (cell: CellInterface) => void;
}

export const ImportBoardCell = ({
  cell,
  cellSize,
  cellMargin,
  isSelected,
  tone,
  onSelect,
}: Props) => {
  const { i18n, t } = useLingui();
  const { colors } = use(ThemeContext).theme;

  const isConflict =
    tone === ImportCellToneEnum.CONFLICT || tone === ImportCellToneEnum.UNCERTAIN_CONFLICT;
  const isEntry = tone === ImportCellToneEnum.ENTRY || tone === ImportCellToneEnum.UNCERTAIN_ENTRY;
  const isUncertain =
    tone === ImportCellToneEnum.UNCERTAIN ||
    tone === ImportCellToneEnum.UNCERTAIN_ENTRY ||
    tone === ImportCellToneEnum.UNCERTAIN_CONFLICT;
  const isEmpty = cell.value === defaultSudokuConfig.blankCellValue;
  const valueBackgroundColor = isEmpty || isEntry ? colors.surface.raised : colors.board.filled;
  const backgroundColor = isConflict
    ? applyColorAlpha(colors.danger, conflictTintAlpha)
    : valueBackgroundColor;
  const cornerStyle = gameGetCellCornerRadius(cell, cellMargin);
  const containerStyles = [
    cellStyles.container(cellSize),
    { backgroundColor },
    cornerStyle,
    gameGetCellGap(cell, cellMargin),
  ];
  const accentColor = interpolateColor(
    accentForegroundBlend,
    [0, 1],
    [applyColorAlpha(colors.accent, 1), colors.text.primary],
  );
  const ringStyles = [styles.ring, cornerStyle, { borderColor: accentColor }];
  const accessibilityLabel = [
    i18n._(
      gameGetCellAccessibilityLabel({
        candidates: [],
        cell,
        eliminatedCandidates: [],
        isEmpty,
        isWrong: isConflict,
      }),
    ),
    ...(isEntry ? [t`handwritten`] : []),
    ...(isUncertain ? [t`check this digit`] : []),
  ].join(", ");
  const accessibilityState = { selected: isSelected };
  const uncertaintyStyles = [
    styles.uncertainty,
    cornerStyle,
    isSelected && styles.selectedUncertainty,
    { borderColor: colors.text.primary },
  ];
  const handlePress = () => onSelect(cell);

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      {...getWebButtonStateProps(accessibilityState)}
      onPress={handlePress}
      tabIndex={-1}
      testID={`${ImportScreenSelectorsEnum.Cell}.${cell.y}-${cell.x}`}
    >
      <View style={containerStyles}>
        <ImportBoardDigit
          accentColor={accentColor}
          cell={cell}
          cellSize={cellSize}
          isConflict={isConflict}
          isEntry={isEntry}
        />
        {isUncertain ? <View pointerEvents="none" style={uncertaintyStyles} /> : null}
        {isSelected ? <View pointerEvents="none" style={ringStyles} /> : null}
      </View>
    </Pressable>
  );
};
