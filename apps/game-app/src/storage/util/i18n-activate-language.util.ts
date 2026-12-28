import { i18n } from "@lingui/core";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as FiberHandle from "effect/FiberHandle";
import * as Scope from "effect/Scope";

import { ModuleLoadError } from "../../@generic/error/module-load.error.ts";
import { messages as enMessages } from "../../i18n/locales/en/messages.ts";

import { applyPluralRulesPolyfill } from "./apply-plural-rules-polyfill.util.ts";

import type { SettingsType } from "@suuudokuuu/progress";

applyPluralRulesPolyfill();

const catalogLoaders: Record<
  SettingsType["language"],
  () => Promise<{ messages: typeof enMessages }>
> = {
  ar: () => import("../../i18n/locales/ar/messages.ts"),
  bn: () => import("../../i18n/locales/bn/messages.ts"),
  de: () => import("../../i18n/locales/de/messages.ts"),
  en: () => Promise.resolve({ messages: enMessages }),
  es: () => import("../../i18n/locales/es/messages.ts"),
  fr: () => import("../../i18n/locales/fr/messages.ts"),
  hi: () => import("../../i18n/locales/hi/messages.ts"),
  id: () => import("../../i18n/locales/id/messages.ts"),
  pt: () => import("../../i18n/locales/pt/messages.ts"),
  sv: () => import("../../i18n/locales/sv/messages.ts"),
  uk: () => import("../../i18n/locales/uk/messages.ts"),
  ur: () => import("../../i18n/locales/ur/messages.ts"),
  zh: () => import("../../i18n/locales/zh/messages.ts"),
};

i18n.load({ en: enMessages });
i18n.activate("en", "en");

const activationHandle = Effect.runSync(
  FiberHandle.make().pipe(Effect.provideService(Scope.Scope, Scope.makeUnsafe())),
);

export const i18nActivateLanguage = Effect.fn("i18nActivateLanguage")(function* (
  language: SettingsType["language"],
) {
  const fiber = yield* FiberHandle.run(
    activationHandle,
    Effect.gen(function* () {
      if (language !== i18n.locale) {
        const { messages } = yield* Effect.tryPromise({
          try: catalogLoaders[language],
          catch: (cause) => ModuleLoadError.make({ cause }),
        });
        yield* Effect.sync(() =>
          i18n.loadAndActivate({
            locale: language,
            locales: [`${language}-u-nu-latn`, "en"],
            messages,
          }),
        );
      }
    }),
  );
  yield* Fiber.join(fiber);
});
