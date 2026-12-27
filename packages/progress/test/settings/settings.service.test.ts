import { expect } from "bun:test";

import { describe, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import { identity } from "effect/Function";
import * as Statement from "effect/sql/Statement";

import { ReactivityKeyEnum } from "../../src/@generic/enum/reactivity-key.enum.ts";
import { SettingsService } from "../../src/settings/service/settings.service.ts";
import { initialSettings } from "../@generic/constant/initial-settings.constant.ts";
import { ProgressTestLayer } from "../@generic/layer/progress-test.layer.ts";
import { trackInvalidations } from "../@generic/util/track-invalidations.util.ts";

const settings = { ...initialSettings, theme: "custom-abc" as const, language: "uk" as const };

describe("SettingsService", () => {
  it.effect("preserves independent patches applied concurrently", () =>
    Effect.gen(function* () {
      const settingsService = yield* SettingsService;

      yield* settingsService.initialize(settings);
      yield* Effect.all(
        [settingsService.update({ language: "de" }), settingsService.update({ hasTimer: false })],
        {
          concurrency: "unbounded",
        },
      ).pipe(
        Effect.provideService(Statement.CurrentTransformer, (statement) =>
          Effect.as(Effect.yieldNow, statement),
        ),
      );
      expect(yield* settingsService.get).toStrictEqual({
        ...settings,
        language: "de",
        hasTimer: false,
      });
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect(
    "initializes defaults once without invalidating and merges updates under the settings key",
    () =>
      Effect.gen(function* () {
        const settingsService = yield* SettingsService;
        const invalidatedKeys = yield* trackInvalidations(identity);

        yield* settingsService.initialize(settings);
        yield* settingsService.initialize({ ...settings, language: "fr" });
        yield* settingsService.update({ language: "de" });

        expect(yield* settingsService.get).toStrictEqual({ ...settings, language: "de" });
        expect(invalidatedKeys).toStrictEqual([ReactivityKeyEnum.Settings]);
      }).pipe(Effect.scoped, Effect.provide(ProgressTestLayer)),
  );
});
