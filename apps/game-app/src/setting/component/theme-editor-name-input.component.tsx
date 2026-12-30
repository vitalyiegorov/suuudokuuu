import { useLingui } from "@lingui/react/macro";
import { AppText, useAppTextStyles } from "@suuudokuuu/ui";
import { use } from "react";
import { TextInput } from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ThemeEditorScreenSelectorsEnum } from "../enum/theme-editor-screen-selectors.enum.ts";
import { ThemeEditorScreenStyles as styles } from "../style/theme-editor-screen.style.ts";

import type { OnEventFn } from "@rnw-community/shared";

interface Props {
  readonly hasError: boolean;
  readonly name: string;
  readonly onChange: OnEventFn<string>;
}

const CustomThemeNameMaxLength = 24;

export const ThemeEditorNameInput = ({ hasError, name, onChange }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const textStyles = useAppTextStyles("body");
  const inputStyles = [
    textStyles,
    styles.nameInput,
    {
      backgroundColor: theme.colors.surface.raised,
      borderColor: hasError ? theme.colors.danger : theme.colors.surface.border,
      color: theme.colors.surface.raisedText,
    },
  ];

  return (
    <>
      <TextInput
        maxLength={CustomThemeNameMaxLength}
        onChangeText={onChange}
        placeholder={t`Theme name`}
        placeholderTextColor={theme.colors.text.hint}
        style={inputStyles}
        testID={ThemeEditorScreenSelectorsEnum.NameInput}
        value={name}
      />
      {hasError && (
        <AppText style={styles.warning} tone="danger" variant="caption">
          {t`Enter a theme name`}
        </AppText>
      )}
    </>
  );
};
