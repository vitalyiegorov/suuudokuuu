import { ColorSchemaEnum } from "@suuudokuuu/progress";
import { Stack } from "expo-router";
import { use, useEffect } from "react";
import { Platform } from "react-native";

import { IsPadConstant } from "../../@generic/constant/is-pad.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { routerLatch } from "../constant/router-latch.constant.ts";

const gameOptions = { gestureEnabled: false };
const webSheetOptions = {
  animation: "fade" as const,
  contentStyle: { backgroundColor: "transparent" },
  gestureEnabled: false,
  presentation: "transparentModal" as const,
};
const nativeSheetOptions = {
  presentation: "formSheet" as const,
  sheetCornerRadius: 24,
  sheetGrabberVisible: true,
};
const padImportOptions = { presentation: "pageSheet" as const };
const modalSheetOptions = Platform.OS === "web" ? webSheetOptions : nativeSheetOptions;
const importSheetOptions = IsPadConstant ? padImportOptions : modalSheetOptions;

export const RootStack = () => {
  const { colorScheme } = use(ThemeContext);

  useEffect(() => {
    routerLatch.openUnsafe();

    return () => {
      routerLatch.closeUnsafe();
    };
  }, []);

  const stackOptions = {
    headerShown: false,
    gestureEnabled: true,
    statusBarStyle: colorScheme === ColorSchemaEnum.Dark ? ("light" as const) : ("dark" as const),
  };

  return (
    <Stack screenOptions={stackOptions}>
      <Stack.Screen dangerouslySingular name="game" options={gameOptions} />
      <Stack.Screen name="settings/[setting]" options={modalSheetOptions} />
      <Stack.Screen name="rating-explainer/[rating]" options={modalSheetOptions} />
      <Stack.Screen name="import" options={importSheetOptions} />
    </Stack>
  );
};
