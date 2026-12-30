import { Platform, Text, type TextProps } from "react-native";

interface Props extends Omit<TextProps, "ref"> {}

export const FitText = (props: Props) => {
  const allowFontScaling = props.allowFontScaling !== false && props.maxFontSizeMultiplier !== 1;
  const isShrunkOnIos = Platform.OS === "ios" && props.adjustsFontSizeToFit === true;
  const ellipsizeMode = isShrunkOnIos ? "clip" : props.ellipsizeMode;

  return <Text {...props} allowFontScaling={allowFontScaling} ellipsizeMode={ellipsizeMode} />;
};
