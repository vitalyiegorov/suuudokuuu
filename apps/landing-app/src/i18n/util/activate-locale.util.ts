import { setupI18n } from "@lingui/core";
import { setI18n } from "@lingui/react/server";

import { messages as arabicGuideMessages } from "../locales/ar/guide/messages.ts";
import { messages as arabicMessages } from "../locales/ar/messages.ts";
import { messages as bengaliMessages } from "../locales/bn/messages.ts";
import { messages as germanGuideMessages } from "../locales/de/guide/messages.ts";
import { messages as germanMessages } from "../locales/de/messages.ts";
import { messages as englishGuideMessages } from "../locales/en/guide/messages.ts";
import { messages as englishMessages } from "../locales/en/messages.ts";
import { messages as spanishGuideMessages } from "../locales/es/guide/messages.ts";
import { messages as spanishMessages } from "../locales/es/messages.ts";
import { messages as frenchGuideMessages } from "../locales/fr/guide/messages.ts";
import { messages as frenchMessages } from "../locales/fr/messages.ts";
import { messages as hindiMessages } from "../locales/hi/messages.ts";
import { messages as indonesianMessages } from "../locales/id/messages.ts";
import { messages as brazilianPortugueseGuideMessages } from "../locales/pt-BR/guide/messages.ts";
import { messages as brazilianPortugueseMessages } from "../locales/pt-BR/messages.ts";
import { messages as swedishMessages } from "../locales/sv/messages.ts";
import { messages as ukrainianGuideMessages } from "../locales/uk/guide/messages.ts";
import { messages as ukrainianMessages } from "../locales/uk/messages.ts";
import { messages as urduMessages } from "../locales/ur/messages.ts";
import { messages as chineseMessages } from "../locales/zh/messages.ts";

import type { GUIDE_LOCALES } from "../constant/guide-locales.constant.ts";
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

const GUIDE_MESSAGES: Readonly<
  Partial<Record<LocaleType, Messages>> & Record<(typeof GUIDE_LOCALES)[number], Messages>
> = {
  en: englishGuideMessages,
  ar: arabicGuideMessages,
  de: germanGuideMessages,
  es: spanishGuideMessages,
  fr: frenchGuideMessages,
  "pt-BR": brazilianPortugueseGuideMessages,
  uk: ukrainianGuideMessages,
};

export const activateLocale = (locale: LocaleType): void => {
  const messages = { ...GUIDE_MESSAGES[locale], ...LOCALE_MESSAGES[locale] };

  setI18n(setupI18n({ locale, messages: { [locale]: messages } }));
};
