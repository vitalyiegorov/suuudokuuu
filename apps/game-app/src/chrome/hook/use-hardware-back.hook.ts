import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { BackHandler, Platform } from "react-native";

import { emptyFn } from "@rnw-community/shared";

export const useHardwareBack = (onBack: () => void): void => {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") {
        return emptyFn;
      }

      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        onBack();

        return true;
      });

      return () => subscription.remove();
    }, [onBack]),
  );
};
