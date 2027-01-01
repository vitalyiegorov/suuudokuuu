import { resolveUnistyleForAnimated } from "@suuudokuuu/ui";
import { Pressable, Text, View } from "react-native";
import { type AnimatedStyle, createAnimatedComponent } from "react-native-reanimated";

import { cs, isDefined } from "@rnw-community/shared";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { PanelControlConstant } from "../constant/panel-control.constant.ts";
import { useDigitTextStyle } from "../hook/use-digit-text-style.hook.ts";
import { DigitButtonStyles } from "../style/digit-button.style.ts";

import type { ComponentProps, PropsWithChildren } from "react";
import type { StyleProp, ViewStyle } from "react-native";

const ReanimatedPressable = createAnimatedComponent(Pressable);

interface Props extends PropsWithChildren<
  Pick<
    ComponentProps<typeof Pressable>,
    | "accessibilityLabel"
    | "accessibilityRole"
    | "accessibilityState"
    | "disabled"
    | "onPress"
    | "onPressIn"
    | "onPressOut"
    | "testID"
  >
> {
  readonly containerTestID?: string;
  readonly isDimmed: boolean;
  readonly label?: number;
  readonly size?: number;
  readonly style?: StyleProp<AnimatedStyle<ViewStyle>>;
  readonly textColor: string;
}

export const DigitKey = ({
  accessibilityState,
  children,
  containerTestID,
  isDimmed,
  label,
  size,
  style,
  textColor,
  ...props
}: Props) => {
  const digitTextStyle = useDigitTextStyle(size);

  const containerStyle = isDefined(size)
    ? DigitButtonStyles.sizedContainer(size)
    : DigitButtonStyles.container;
  const hitSlop = isDefined(size) ? 0 : PanelControlConstant.hitSlop;
  const buttonStyles = [
    resolveUnistyleForAnimated(DigitButtonStyles.button),
    style,
    cs(isDimmed, resolveUnistyleForAnimated(DigitButtonStyles.exhausted)),
  ];
  const textStyles = [DigitButtonStyles.text, digitTextStyle, { color: textColor }];

  return (
    <View style={containerStyle} testID={containerTestID}>
      <ReanimatedPressable
        {...props}
        accessibilityState={accessibilityState}
        {...(isDefined(accessibilityState) && getWebButtonStateProps(accessibilityState))}
        hitSlop={hitSlop}
        style={buttonStyles}
      >
        {children}
        {isDefined(label) && (
          <Text allowFontScaling={false} style={textStyles}>
            {label}
          </Text>
        )}
      </ReanimatedPressable>
    </View>
  );
};
