import { use } from "react";
import { View } from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { FieldCellSuccessOutlineStyles as styles } from "../style/field-cell-success-outline.style.ts";

interface Props {
  readonly isActive: boolean;
}

export const FieldCellSuccessOutline = ({ isActive }: Props) => {
  const { theme } = use(ThemeContext);

  const { board, ink } = theme.colors;
  const outlineStyle = [styles.outline, { borderColor: isActive ? board.selectedText : ink }];

  return <View accessible={false} aria-hidden pointerEvents="none" style={outlineStyle} />;
};
