import { messages as arabicTechniqueMessages } from "../locales/ar/technique/messages.ts";
import { messages as englishTechniqueMessages } from "../locales/en/technique/messages.ts";
import { messages as spanishTechniqueMessages } from "../locales/es/technique/messages.ts";
import { messages as ukrainianTechniqueMessages } from "../locales/uk/technique/messages.ts";

import type { LocaleType } from "../type/locale.type.ts";
import type { TECHNIQUE_LOCALES } from "./technique-locales.constant.ts";
import type { Messages } from "@lingui/core";

export const TECHNIQUE_MESSAGES: Readonly<
  Partial<Record<LocaleType, Messages>> & Record<(typeof TECHNIQUE_LOCALES)[number], Messages>
> = {
  en: englishTechniqueMessages,
  ar: arabicTechniqueMessages,
  es: spanishTechniqueMessages,
  uk: ukrainianTechniqueMessages,
};
