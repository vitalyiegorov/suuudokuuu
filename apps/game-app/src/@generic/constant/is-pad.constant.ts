import { Platform } from "react-native";

export const IsPadConstant = Platform.OS === "ios" && Platform.isPad;
