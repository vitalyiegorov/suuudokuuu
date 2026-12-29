import { usePathname } from "expo-router";
import { useEffect, useRef } from "react";

import { emptyFn } from "@rnw-community/shared";

import { runCurrentRunCommand } from "../util/run-current-run-command.util.ts";

import { useOpenBoard } from "./use-open-board.hook.ts";

export const useResumeGame = () => {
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
