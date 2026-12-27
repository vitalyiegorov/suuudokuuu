import { useEffect } from "react";

import { routerLatch } from "../constant/router-latch.constant.ts";

export const RouterReadySignal = () => {
  useEffect(() => {
    routerLatch.openUnsafe();
  }, []);

  return null;
};
