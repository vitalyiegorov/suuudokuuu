import { DifficultyEnum } from "@suuudokuuu/generator";
import * as Effect from "effect/Effect";

import { isDefined } from "@rnw-community/shared";

import { WidgetIconEnum } from "../enum/widget-icon.enum.ts";
import { HostRequestError } from "../error/host-request.error.ts";
import { WindowOpenError } from "../error/window-open.error.ts";

import { NewPuzzleMenuItem } from "./new-puzzle-menu-item.component.tsx";
import { WidgetIcon } from "./widget-icon.component.tsx";

import type { WidgetPuzzleInterface } from "../interface/widget-puzzle.interface.ts";
import type { App } from "@modelcontextprotocol/ext-apps";
import type { MouseEvent } from "react";

const difficulties = [
  DifficultyEnum.Easy,
  DifficultyEnum.Medium,
  DifficultyEnum.Hard,
  DifficultyEnum.Nightmare,
  DifficultyEnum.Hell,
];

const openPlayUrl = (app: App, url: string) =>
  Effect.tryPromise({
    try: () => app.openLink({ url }),
    catch: (cause) => HostRequestError.make({ cause }),
  }).pipe(
    Effect.flatMap((result) => (result.isError === true ? Effect.fail(result) : Effect.void)),
    Effect.catch(() =>
      Effect.try({
        try: () => void window.open(url, "_blank", "noopener"),
        catch: (cause) => WindowOpenError.make({ cause }),
      }),
    ),
  );

interface Props {
  readonly app: App;
  readonly puzzle: Pick<WidgetPuzzleInterface, "date" | "difficulty" | "playUrl">;
  readonly onClose: () => void;
  readonly onNewPuzzle?: (difficulty: DifficultyEnum, focusFirstEditable: boolean) => void;
  readonly onDailyPuzzle?: (focusFirstEditable: boolean) => void;
}

export const GameMenuList = ({
  app,
  onClose,
  onDailyPuzzle,
  onNewPuzzle,
  puzzle: { date, difficulty: currentDifficulty, playUrl },
}: Props) => {
  const isDaily = isDefined(date);
  const menuDifficulties = difficulties.includes(currentDifficulty)
    ? difficulties
    : [...difficulties, currentDifficulty];

  const handleDaily = (event: MouseEvent<HTMLButtonElement>) => {
    onClose();
    onDailyPuzzle?.(event.detail === 0);
  };

  const handleOpenLink = (event: MouseEvent<HTMLAnchorElement>) => {
    onClose();
    if (!isDefined(app.getHostCapabilities()?.openLinks)) {
      return;
    }

    event.preventDefault();
    Effect.runFork(openPlayUrl(app, playUrl));
  };

  return (
    <div aria-label="Game options" className="game-menu__list" role="menu">
      {isDefined(onNewPuzzle) && (
        <>
          <p aria-hidden="true" className="game-menu__heading">
            New puzzle
          </p>
          {menuDifficulties.map((difficulty) => (
            <NewPuzzleMenuItem
              difficulty={difficulty}
              key={difficulty}
              onClose={onClose}
              onNewPuzzle={onNewPuzzle}
            />
          ))}
          <hr className="game-menu__separator" />
        </>
      )}
      {isDefined(onDailyPuzzle) && (
        <button
          aria-current={isDaily}
          className="game-menu__item"
          onClick={handleDaily}
          role="menuitem"
          type="button"
        >
          <WidgetIcon icon={WidgetIconEnum.CALENDAR} />
          Daily puzzle
          {isDaily && <WidgetIcon icon={WidgetIconEnum.CHECK} />}
        </button>
      )}
      <a
        className="game-menu__item"
        href={playUrl}
        onClick={handleOpenLink}
        rel="noreferrer"
        role="menuitem"
        target="_blank"
      >
        <WidgetIcon icon={WidgetIconEnum.EXTERNAL} />
        Open in Suuudokuuu
      </a>
    </div>
  );
};
