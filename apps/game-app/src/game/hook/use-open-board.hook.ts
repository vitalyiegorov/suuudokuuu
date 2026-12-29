import { useRouter, useSegments } from "expo-router";
import { Platform } from "react-native";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";

export const useOpenBoard = () => {
  const router = useRouter();
  const [rootSegment] = useSegments();

  return () => {
    if (Platform.OS !== "web" || router.canDismiss()) {
      router.dismissTo("/game");

      return;
    }

    if (rootSegment !== "(tabs)") {
      router.dismissTo(HomeHrefConstant);
    }

    router.push("/game");
  };
};
