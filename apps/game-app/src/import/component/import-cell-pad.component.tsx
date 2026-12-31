import { defaultSudokuConfig } from "@suuudokuuu/generator";
import { ControlSizeConstant, SpacingConstant } from "@suuudokuuu/theme";
import { useAppLayout } from "@suuudokuuu/ui";
import { View } from "react-native";

import { ShortScreenHeightConstant } from "../../@generic/constant/short-screen-height.constant.ts";
import { ImportCellPadStyles as styles } from "../style/import-cell-pad.style.ts";

import { ImportCellPadButton } from "./import-cell-pad-button.component.tsx";

const padValues = Array.from({ length: defaultSudokuConfig.fieldSize }, (_, index) => index + 1);
const firstRowLength = 5;
const padRows = [
  padValues.slice(0, firstRowLength),
  [...padValues.slice(firstRowLength), defaultSudokuConfig.blankCellValue],
];

interface Props {
  readonly isDisabled: boolean;
  readonly onInput: (value: number) => void;
  readonly width: number;
}

export const ImportCellPad = ({ isDisabled, onInput, width }: Props) => {
  const isShortScreen = useAppLayout().height < ShortScreenHeightConstant;
  const rowHeight = isShortScreen ? ControlSizeConstant.sm : ControlSizeConstant.md;
  const rowStyles = styles.row(rowHeight);
  const keySize = Math.min(rowHeight, Math.floor(width / firstRowLength)) - SpacingConstant.xs;

  return (
    <View style={styles.pad}>
      {padRows.map((row) => (
        <View key={row.join("")} style={rowStyles}>
          {row.map((value) => (
            <ImportCellPadButton
              isDisabled={isDisabled}
              key={value}
              onInput={onInput}
              size={keySize}
              value={value}
            />
          ))}
        </View>
      ))}
    </View>
  );
};
