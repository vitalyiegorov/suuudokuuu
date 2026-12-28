import { messages as arabicGuideMessages } from "../locales/ar/guide/messages.ts";
import { messages as germanGuideMessages } from "../locales/de/guide/messages.ts";
import { messages as englishGuideMessages } from "../locales/en/guide/messages.ts";
import { messages as spanishGuideMessages } from "../locales/es/guide/messages.ts";
import { messages as frenchGuideMessages } from "../locales/fr/guide/messages.ts";
import { messages as brazilianPortugueseGuideMessages } from "../locales/pt-BR/guide/messages.ts";
import { messages as ukrainianGuideMessages } from "../locales/uk/guide/messages.ts";

import type { LocaleType } from "../type/locale.type.ts";
import type { GUIDE_LOCALES } from "./guide-locales.constant.ts";
import type { Messages } from "@lingui/core";

export const GUIDE_MESSAGES: Readonly<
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
