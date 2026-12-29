import { MarkColorsConstant, getReadableColor } from "@suuudokuuu/theme";
import { use } from "react";
import { View, type ViewStyle } from "react-native";

import { isDefined, isEmptyArray } from "@rnw-community/shared";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { CellMarkColorNamesConstant } from "../constant/cell-mark-color-names.constant.ts";

import { CellMarkShape } from "./cell-mark-shape.component.tsx";

import type { FieldCellStateInterface } from "@suuudokuuu/field-core";
import type { CellMarkEnum } from "@suuudokuuu/generator";
import type { ThemeInterface } from "@suuudokuuu/theme";

const notesPerRow = 3;
const freeNotePlaces = [9, 3, 6, 7, 1, 4, 8, 2, 5];
const emptyCellShapeRatio = 0.33;
const freeShapeRatio = 0.28;
const crowdedShapeRatio = 0.17;
const errorOutlineGap = 1;

const toPercent = (ratio: number) => `${ratio * 100}%` as const;

const getShapeRatio = (notes: readonly number[], isCrowded: boolean, isEmpty: boolean) => {
  if (isCrowded) {
    return crowdedShapeRatio;
  }

  return isEmpty && isEmptyArray(notes) ? emptyCellShapeRatio : freeShapeRatio;
};

const getMarkOutlineColor = (theme: ThemeInterface, isActive: boolean, isSameDigit: boolean) => {
  if (isActive) {
    return theme.colors.board.selectedText;
  }

  return isSameDigit ? theme.colors.board.sameValueText : theme.colors.ink;
};

interface Props {
  readonly backgroundColor: string;
  readonly cellSize: number;
  readonly isSameDigit: boolean;
  readonly mark: CellMarkEnum;
  readonly outlineWidth: number;
  readonly state: FieldCellStateInterface;
}

export const FieldCellMark = (props: Props) => {
  const { backgroundColor, cellSize, isSameDigit, mark, outlineWidth, state } = props;
  const { isActive, isEmpty } = state.content;

  const { theme } = use(ThemeContext);

  const notes = state.shouldShowCandidates ? state.content.candidates : [];
  const place = freeNotePlaces.find((note) => !notes.includes(note));
  const isCrowded = !isDefined(place);
  const size = Math.round((cellSize - outlineWidth * 2) * getShapeRatio(notes, isCrowded, isEmpty));
  const column = isDefined(place) ? ((place - 1) % notesPerRow) + 0.5 : 2;
  const row = isDefined(place) ? Math.floor((place - 1) / notesPerRow) + 0.5 : 2;
  const textColor = getMarkOutlineColor(theme, isActive, isSameDigit);
  const crowdedColor = getReadableColor(
    MarkColorsConstant[CellMarkColorNamesConstant[mark]],
    textColor,
    backgroundColor,
  );
  const outlineColor = isCrowded ? crowdedColor : textColor;
  const edgeGap = outlineWidth > 0 ? errorOutlineGap : 0;
  const areaStyle: ViewStyle = {
    bottom: edgeGap,
    left: 0,
    position: "absolute",
    right: edgeGap,
    top: 0,
  };
  const shapeStyle: ViewStyle = {
    left: toPercent(column / notesPerRow),
    marginLeft: -size / 2,
    marginTop: -size / 2,
    position: "absolute",
    top: toPercent(row / notesPerRow),
  };

  return (
    <View pointerEvents="none" style={areaStyle}>
      <View style={shapeStyle}>
        <CellMarkShape
          mark={mark}
          outlineColor={outlineColor}
          size={size}
          {...(isCrowded && { fillColor: crowdedColor })}
        />
      </View>
    </View>
  );
};
