import * as Effect from "effect/Effect";
import { clearInitialURL, getLinkingURL } from "expo-linking";
import { Platform } from "react-native";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { routerLatch } from "../shell/constant/router-latch.constant.ts";

import type { NativeIntent } from "expo-router";

const takeLatestLink = () => {
  const latestLink = getLinkingURL();

  if (isDefined(latestLink)) {
    clearInitialURL();
  }

  return latestLink;
};

const latestLinkWhenRouterReady = routerLatch.whenOpen(Effect.sync(takeLatestLink));

export const redirectSystemPath: NativeIntent["redirectSystemPath"] = ({ initial, path }) => {
  if (Platform.OS !== "android") {
    return path;
  }

  return initial ? (takeLatestLink() ?? path) : Effect.runPromise(latestLinkWhenRouterReady);
};

const subscribeToEarlyLink: NativeIntent["legacy_subscribe"] = (openLink) => {
  if (Platform.OS !== "android") {
    return emptyFn;
  }

  const earlyLinkFiber = Effect.runFork(
    Effect.map(latestLinkWhenRouterReady, (earlyLink) => {
      if (isDefined(earlyLink)) {
        openLink(earlyLink);
      }
    }),
  );

  return () => earlyLinkFiber.interruptUnsafe();
};

export { subscribeToEarlyLink as legacy_subscribe };
