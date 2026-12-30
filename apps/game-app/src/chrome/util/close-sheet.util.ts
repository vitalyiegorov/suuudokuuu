import { router } from "expo-router";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";

export const closeSheet = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(HomeHrefConstant);
  }
};
