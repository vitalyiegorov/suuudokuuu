import { defaultSudokuConfig } from "@suuudokuuu/generator";
import { SpacingConstant } from "@suuudokuuu/theme";
import { View } from "react-native";

import { ImportCellPadStyles as styles } from "../style/import-cell-pad.style.ts";

import { ImportCellPadButton } from "./import-cell-pad-button.component.tsx";

const padValues = [
  ...Array.from({ length: defaultSudokuConfig.fieldSize }, (_, index) => index + 1),
  defaultSudokuConfig.blankCellValue,
];

interface Props {
  readonly isDisabled: boolean;
  readonly onInput: (value: number) => void;
  readonly rowHeight: number;
  readonly rowCount: number;
  readonly width: number;
}

export const ImportCellPad = ({ isDisabled, onInput, rowHeight, rowCount, width }: Props) => {
  const rowLength = padValues.length / rowCount;
  const padRows = Array.from({ length: rowCount }, (_, index) =>
    padValues.slice(index * rowLength, (index + 1) * rowLength),
  );
  const rowStyles = styles.row(rowHeight);
  const keySize = Math.min(rowHeight, Math.floor(width / rowLength)) - SpacingConstant.xs;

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
