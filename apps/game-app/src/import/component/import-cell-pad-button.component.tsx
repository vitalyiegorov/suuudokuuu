import { useLingui } from "@lingui/react/macro";
import { defaultSudokuConfig } from "@suuudokuuu/generator";
import { resolveUnistyleForAnimated } from "@suuudokuuu/ui";
import LucideDelete from "lucide-react-native/icons/delete";
import { use } from "react";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

import { DigitKey } from "../../game/component/digit-key.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { ImportCellPadStyles as styles } from "../style/import-cell-pad.style.ts";

const DeleteIconSize = 24;

interface Props {
  readonly value: number;
  readonly size: number;
  readonly isDisabled: boolean;
  readonly onInput: (value: number) => void;
}

export const ImportCellPadButton = ({ value, size, isDisabled, onInput }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const isPressed = useSharedValue(false);
  const { border, raised, subtle } = theme.colors.surface;
  const ringColor = isDisabled ? theme.colors.text.hint : border;
  const pressedStyle = useAnimatedStyle(
    () => ({ backgroundColor: isPressed.value ? subtle : raised, borderColor: ringColor }),
    [raised, ringColor, subtle],
  );

  const handlePress = () => onInput(value);
  const handlePressIn = () => {
    isPressed.set(true);
  };
  const handlePressOut = () => {
    isPressed.set(false);
  };

  const isClear = value === defaultSudokuConfig.blankCellValue;
  const circleStyles = [resolveUnistyleForAnimated(styles.circle), pressedStyle];

  return (
    <DigitKey
      accessibilityRole="button"
      disabled={isDisabled}
      isDimmed={isDisabled}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      size={size}
      textColor={theme.colors.numpad.text}
      {...(isClear
        ? { accessibilityLabel: t`Clear cell`, testID: ImportScreenSelectorsEnum.ClearButton }
        : { label: value, testID: `${ImportScreenSelectorsEnum.PadValue}.${value}` })}
    >
      <Animated.View style={circleStyles}>
        {isClear && <LucideDelete color={theme.colors.numpad.text} size={DeleteIconSize} />}
      </Animated.View>
    </DigitKey>
  );
};
