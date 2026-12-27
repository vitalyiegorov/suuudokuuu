import * as Context from "effect/Context";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

import { SettingsRepository } from "../repository/settings.repository.ts";

export class SettingsService extends Context.Service<SettingsService>()(
  "@suuudokuuu/progress/SettingsService",
  {
    make: Effect.gen(function* () {
      const settingsRepository = yield* SettingsRepository;

      return {
        get: settingsRepository.get,
        initialize: settingsRepository.initialize,
        update: settingsRepository.update,
      };
    }),
  },
) {
  static readonly layer = Layer.effect(SettingsService, SettingsService.make).pipe(
    Layer.provide(SettingsRepository.layer),
  );
}
