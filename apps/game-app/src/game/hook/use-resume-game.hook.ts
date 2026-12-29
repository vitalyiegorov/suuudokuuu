import { usePathname } from "expo-router";
import { useEffect, useRef } from "react";

import { emptyFn } from "@rnw-community/shared";

import { runCurrentRunCommand } from "../util/run-current-run-command.util.ts";

import { useOpenBoard } from "./use-open-board.hook.ts";

import type { OnEventFn } from "@rnw-community/shared";

export const useResumeGame = (): OnEventFn => {
  const pathname = usePathname();
  const openBoard = useOpenBoard();
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  return () =>
    void runCurrentRunCommand((currentRunService) => currentRunService.resume).then(() => {
      if (pathnameRef.current !== "/game") {
        openBoard();
      }
    }, emptyFn);
};
