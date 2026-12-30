import { defineConfig } from "@lingui/cli";
import { formatter } from "@lingui/format-po";

import { DEFAULT_LOCALE } from "./src/i18n/constant/default-locale.constant.ts";
import { TECHNIQUE_LOCALES } from "./src/i18n/constant/technique-locales.constant.ts";
import { TECHNIQUE_MESSAGE_SOURCES } from "./src/i18n/constant/technique-message-sources.constant.ts";

export default defineConfig({
  sourceLocale: DEFAULT_LOCALE,
  locales: [...TECHNIQUE_LOCALES],
  format: formatter({ lineNumbers: false }),
  catalogs: [
    {
      path: "<rootDir>/src/i18n/locales/{locale}/technique/messages",
      include: TECHNIQUE_MESSAGE_SOURCES,
    },
  ],
});
