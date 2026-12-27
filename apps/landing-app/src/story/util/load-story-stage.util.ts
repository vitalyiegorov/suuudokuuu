import { isDefined } from "@rnw-community/shared";

import type { StoryStage } from "../class/story-stage.class.ts";
import type { StoryDataInterface } from "../interface/story-data.interface.ts";

const CALM_DELAY = 200;
const DISPLAY_FONT_PROPERTY = "--landing-font-display";

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|basic render|software/iu;

const hasFastGraphics = (): boolean => {
  const context = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: true });

  if (!isDefined(context)) {
    return false;
  }

  const renderer = String(
    context.getParameter(
      context.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ??
        context.RENDERER,
    ),
  );
  context.getExtension("WEBGL_lose_context")?.loseContext();

  return !SOFTWARE_RENDERER.test(renderer);
};

const wantsLessData = (): boolean => {
  const connection: unknown = "connection" in window.navigator ? window.navigator.connection : null;

  return (
    typeof connection === "object" &&
    connection !== null &&
    "saveData" in connection &&
    connection.saveData === true
  );
};

const waitForCalm = (signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const settle = (): void => void window.setTimeout(resolve, CALM_DELAY);

    if (document.readyState === "complete") {
      settle();
    } else {
      window.addEventListener("load", settle, { once: true, signal });
    }
  });

const createStage = (
  picture: HTMLElement,
  data: StoryDataInterface,
  signal: AbortSignal,
): Promise<StoryStage | null> =>
  import("../class/story-stage.class.ts").then((module) => {
    if (signal.aborted) {
      return null;
    }

    return new module.StoryStage(
      data,
      window.getComputedStyle(picture).getPropertyValue(DISPLAY_FONT_PROPERTY),
    ).compile();
  });

export const loadStoryStage = (
  picture: HTMLElement,
  data: StoryDataInterface,
  signal: AbortSignal,
): Promise<StoryStage | null> =>
  waitForCalm(signal).then(() =>
    signal.aborted || wantsLessData() || !hasFastGraphics()
      ? null
      : createStage(picture, data, signal),
  );
