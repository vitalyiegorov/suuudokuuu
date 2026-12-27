import * as Effect from "effect/Effect";

import { WidgetIconEnum } from "../enum/widget-icon.enum.ts";
import { HostRequestError } from "../error/host-request.error.ts";

import { WidgetIcon } from "./widget-icon.component.tsx";

import type { App, McpUiDisplayMode } from "@modelcontextprotocol/ext-apps";

interface Props {
  readonly app: App;
  readonly displayMode: McpUiDisplayMode;
}

export const DisplayModeButton = ({ app, displayMode }: Props) => {
  const isFullscreen = displayMode === "fullscreen";
  const label = isFullscreen ? "Exit full screen" : "Play full screen";
  const icon = isFullscreen ? WidgetIconEnum.COLLAPSE : WidgetIconEnum.EXPAND;

  const handleToggle = () => {
    Effect.runFork(
      Effect.tryPromise({
        try: () => app.requestDisplayMode({ mode: isFullscreen ? "inline" : "fullscreen" }),
        catch: (cause) => HostRequestError.make({ cause }),
      }).pipe(Effect.ignore),
    );
  };

  return (
    <button
      aria-label={label}
      className="icon-button"
      onClick={handleToggle}
      title={label}
      type="button"
    >
      <WidgetIcon icon={icon} />
    </button>
  );
};
