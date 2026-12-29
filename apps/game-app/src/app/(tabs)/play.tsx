import { useLingui } from "@lingui/react/macro";
import { DifficultySchema, SettingsService } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { PageHead } from "../../chrome/component/page-head.component.tsx";
import { PageHeader } from "../../chrome/component/page-header.component.tsx";
import { Page } from "../../chrome/component/page.component.tsx";
import { PageHorizontalSafeAreaEdges } from "../../chrome/constant/page-horizontal-safe-area-edges.constant.ts";
import { HomeScreen } from "../../shell/screen/home.screen.tsx";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

export default function PlayPage() {
  const { t } = useLingui();
  const { setParams } = useRouter();
  const params = useLocalSearchParams<{ difficulty?: string | string[] }>();
  const difficulty = Option.getOrUndefined(
    Schema.decodeUnknownOption(DifficultySchema)(params.difficulty),
  );

  useEffect(() => {
    if (!isDefined(difficulty)) {
      return emptyFn;
    }

    const fiber = appRuntime.runFork(
      Effect.flatMap(SettingsService, (settingsService) =>
        settingsService.update({ lastGameDifficulty: difficulty }),
      ).pipe(
        Effect.tap(() => Effect.sync(() => setParams({ difficulty: void 0 }))),
        Effect.tapCause(logErrorCause),
      ),
    );

    return () => fiber.interruptUnsafe();
  }, [difficulty, setParams]);

  return (
    <Page edges={PageHorizontalSafeAreaEdges}>
      <PageHead isNoIndex title={t`Play Sudoku — Suuudokuuu`} />
      <PageHeader title={t`Play`} />

      <HomeScreen />
    </Page>
  );
}
