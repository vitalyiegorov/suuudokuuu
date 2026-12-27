import "../../app/global.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

import { isNotEmptyString } from "@rnw-community/shared";

import { MicrosoftClarity } from "../../analytics/component/microsoft-clarity.component.tsx";
import { RIGHT_TO_LEFT_LOCALES } from "../../i18n/constant/right-to-left-locales.constant.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { buildComfortScaleInitScript } from "../util/build-comfort-scale-init-script.util.ts";

import { SiteFooter } from "./site-footer.component.tsx";
import { SiteHeader } from "./site-header.component.tsx";

import type { LocaleType } from "../../i18n/type/locale.type.ts";
import type { ReactNode } from "react";

const CLARITY_PROJECT_ID_ENVIRONMENT_VARIABLE = "NEXT_PUBLIC_CLARITY_PROJECT_ID";

const ANALYTICS_ENVIRONMENT_VARIABLE = "LANDING_ANALYTICS";

const ANALYTICS_ENABLED_FLAG = "1";

interface Props {
  locale: LocaleType;
  children: ReactNode;
}

export const SiteDocument = ({ children, locale }: Props) => {
  activateLocale(locale);
  const comfortScaleInitScript = { __html: buildComfortScaleInitScript() };
  const direction = RIGHT_TO_LEFT_LOCALES.includes(locale) ? "rtl" : "ltr";
  const clarityProjectId = process.env[CLARITY_PROJECT_ID_ENVIRONMENT_VARIABLE];
  const isAnalyticsEnabled = process.env[ANALYTICS_ENVIRONMENT_VARIABLE] === ANALYTICS_ENABLED_FLAG;
  const isClarityEnabled = isAnalyticsEnabled && isNotEmptyString(clarityProjectId);

  return (
    <html dir={direction} lang={locale}>
      <body>
        <script dangerouslySetInnerHTML={comfortScaleInitScript} />
        <SiteHeader locale={locale} />
        {children}
        <SiteFooter />
        {isAnalyticsEnabled ? <Analytics /> : null}
        {isAnalyticsEnabled ? <SpeedInsights /> : null}
        {isClarityEnabled ? <MicrosoftClarity projectId={clarityProjectId} /> : null}
      </body>
    </html>
  );
};
