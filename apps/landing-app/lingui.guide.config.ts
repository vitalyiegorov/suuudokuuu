import { defineConfig } from "@lingui/cli";
import { formatter } from "@lingui/format-po";

import { DEFAULT_LOCALE } from "./src/i18n/constant/default-locale.constant.ts";
import { GUIDE_LOCALES } from "./src/i18n/constant/guide-locales.constant.ts";
import { GUIDE_MESSAGE_SOURCES } from "./src/i18n/constant/guide-message-sources.constant.ts";

export default defineConfig({
  sourceLocale: DEFAULT_LOCALE,
  locales: [...GUIDE_LOCALES],
  format: formatter({ lineNumbers: false }),
  catalogs: [
    {
      path: "<rootDir>/src/i18n/locales/{locale}/guide/messages",
      include: GUIDE_MESSAGE_SOURCES,
    },
  ],
});
