import { Text, type TextProps } from "react-native";

interface Props extends Omit<TextProps, "ref"> {}

export const FitText = (props: Props) => {
  const allowFontScaling = props.allowFontScaling !== false && props.maxFontSizeMultiplier !== 1;

  return <Text {...props} allowFontScaling={allowFontScaling} />;
};
