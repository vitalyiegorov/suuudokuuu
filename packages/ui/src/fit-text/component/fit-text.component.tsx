import { Text, type TextProps } from "react-native";

interface Props extends Omit<TextProps, "ref"> {}

export const FitText = (props: Props) => (
  <Text {...props} allowFontScaling={props.maxFontSizeMultiplier !== 1} />
);
