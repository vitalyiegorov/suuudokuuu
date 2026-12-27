import { SITE_VIEWPORT } from "../../@generic/constant/site-viewport.constant.ts";
import { SiteDocument } from "../../chrome/component/site-document.component.tsx";
import { DEFAULT_LOCALE } from "../../i18n/constant/default-locale.constant.ts";
import { buildRootMetadata } from "../../seo/util/build-root-metadata.util.ts";

import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = buildRootMetadata();

export const viewport: Viewport = SITE_VIEWPORT;

interface Props {
  children: ReactNode;
}

const EnglishLayout = ({ children }: Props) => (
  <SiteDocument locale={DEFAULT_LOCALE}>{children}</SiteDocument>
);

export default EnglishLayout;
