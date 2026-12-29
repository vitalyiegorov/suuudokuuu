import { use } from "react";
import { Pressable } from "react-native";

import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

interface Props {
  readonly description: string;
  readonly maxMistakes: number;
  readonly title: string;
}

export const HomeScreenMistakesOption = ({ description, maxMistakes, title }: Props) => {
  const { theme } = use(ThemeContext);
  const { lastGameMaxMistakes } = useSettings();
  const saveSettings = useSaveSettings();
  const { ink, inkText, surface, text } = theme.colors;

  const isSelected = lastGameMaxMistakes === maxMistakes;
  const optionStyles = [
    styles.optionCard,
    {
      backgroundColor: isSelected ? ink : "transparent",
      borderColor: isSelected ? ink : surface.border,
    },
    styles.mistakeOptionCard,
  ];
  const titleStyles = [styles.optionTitle, { color: isSelected ? inkText : text.primary }];
  const descriptionStyles = [styles.optionDescription, { color: isSelected ? inkText : text.hint }];

  const accessibilityState = { selected: isSelected };

  const handlePress = () => saveSettings({ lastGameMaxMistakes: maxMistakes });

  return (
    <Pressable
      accessibilityLabel={`${title}, ${description}`}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      {...getWebButtonStateProps(accessibilityState)}
      onPress={handlePress}
      style={optionStyles}
      testID={`${HomeScreenSelectorsEnum.MistakeOption}.${maxMistakes}`}
    >
      <BlackText adjustsFontSizeToFit numberOfLines={1} style={titleStyles}>
        {title}
      </BlackText>
      <BlackText adjustsFontSizeToFit numberOfLines={1} style={descriptionStyles}>
        {description}
      </BlackText>
    </Pressable>
  );
};
