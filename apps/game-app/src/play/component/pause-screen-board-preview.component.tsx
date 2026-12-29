import { use } from "react";
import { View } from "react-native";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { BoardLines } from "../../game/component/board-lines.component.tsx";
import { CellStyles as cellStyles } from "../../game/style/cell.style.ts";
import { FieldStyles as fieldStyles } from "../../game/style/field.style.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { PauseScreenBoardPreviewStyles as styles } from "../style/pause-screen-board-preview.style.ts";

import type { Sudoku } from "@suuudokuuu/generator";

const cellSize = 10;
const GivenMarkAlpha = 0.3;

interface Props {
  readonly playerCellIndexes: ReadonlySet<number>;
  readonly sudoku: Sudoku;
}

export const PauseScreenBoardPreview = ({ playerCellIndexes, sudoku }: Props) => {
  const { theme } = use(ThemeContext);
  const cellContainerStyles = [
    cellStyles.container(cellSize),
    { backgroundColor: theme.colors.surface.raised },
  ];
  const playerMarkStyles = [styles.digitMark, { backgroundColor: theme.colors.ink }];
  const givenMarkStyles = [
    styles.digitMark,
    { backgroundColor: applyColorAlpha(theme.colors.ink, GivenMarkAlpha) },
  ];

  return (
    <View accessibilityElementsHidden importantForAccessibility="no" style={fieldStyles.wrapper}>
      {sudoku.Field.map((row, rowIndex) => (
        <View key={rowIndex} style={fieldStyles.row}>
          {row.map((cell, cellIndex) => (
            <View key={cellIndex} style={cellContainerStyles}>
              {sudoku.isBlankCell(cell) ? null : (
                <View
                  style={
                    playerCellIndexes.has(rowIndex * row.length + cellIndex)
                      ? playerMarkStyles
                      : givenMarkStyles
                  }
                />
              )}
            </View>
          ))}
        </View>
      ))}
      <BoardLines cellMargin={0} cellSize={cellSize} />
    </View>
  );
};
