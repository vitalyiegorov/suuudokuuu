import { setupI18n } from "@lingui/core";
import { setI18n } from "@lingui/react/server";

import { GUIDE_MESSAGES } from "../constant/guide-messages.constant.ts";
import { TECHNIQUE_MESSAGES } from "../constant/technique-messages.constant.ts";
import { messages as arabicMessages } from "../locales/ar/messages.ts";
import { messages as bengaliMessages } from "../locales/bn/messages.ts";
import { messages as germanMessages } from "../locales/de/messages.ts";
import { messages as englishMessages } from "../locales/en/messages.ts";
import { messages as spanishMessages } from "../locales/es/messages.ts";
import { messages as frenchMessages } from "../locales/fr/messages.ts";
import { messages as hindiMessages } from "../locales/hi/messages.ts";
import { messages as indonesianMessages } from "../locales/id/messages.ts";
import { messages as brazilianPortugueseMessages } from "../locales/pt-BR/messages.ts";
import { messages as swedishMessages } from "../locales/sv/messages.ts";
import { messages as ukrainianMessages } from "../locales/uk/messages.ts";
import { messages as urduMessages } from "../locales/ur/messages.ts";
import { messages as chineseMessages } from "../locales/zh/messages.ts";

import type { LocaleType } from "../type/locale.type.ts";
import type { Messages } from "@lingui/core";

const LOCALE_MESSAGES: Readonly<Record<LocaleType, Messages>> = {
  en: englishMessages,
  ar: arabicMessages,
  bn: bengaliMessages,
  de: germanMessages,
  es: spanishMessages,
  fr: frenchMessages,
  hi: hindiMessages,
  id: indonesianMessages,
  "pt-BR": brazilianPortugueseMessages,
  sv: swedishMessages,
  uk: ukrainianMessages,
  ur: urduMessages,
  zh: chineseMessages,
};

export const activateLocale = (locale: LocaleType): void => {
  const messages = {
    ...TECHNIQUE_MESSAGES[locale],
    ...GUIDE_MESSAGES[locale],
    ...LOCALE_MESSAGES[locale],
  };

  setI18n(setupI18n({ locale, messages: { [locale]: messages } }));
};
