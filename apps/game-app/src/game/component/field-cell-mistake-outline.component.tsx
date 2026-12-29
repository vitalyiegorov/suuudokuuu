import { use } from "react";
import { View } from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { FieldCellMistakeOutlineSelectorsEnum } from "../enum/field-cell-mistake-outline-selectors.enum.ts";
import { FieldCellMistakeOutlineStyles as styles } from "../style/field-cell-mistake-outline.style.ts";
import { FieldCellSuccessOutlineStyles } from "../style/field-cell-success-outline.style.ts";

export const FieldCellMistakeOutline = () => {
  const { theme } = use(ThemeContext);
  const outlineStyle = [
    FieldCellSuccessOutlineStyles.outline,
    styles.outline,
    { borderColor: theme.colors.danger },
  ];
  const contrastLineStyle = [styles.contrastLine, { borderColor: theme.colors.background }];

  return (
    <View
      accessible={false}
      aria-hidden
      pointerEvents="none"
      style={outlineStyle}
      testID={FieldCellMistakeOutlineSelectorsEnum.Root}
    >
      <View style={contrastLineStyle} />
    </View>
  );
};
