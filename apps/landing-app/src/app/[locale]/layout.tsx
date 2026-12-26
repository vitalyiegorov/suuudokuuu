import { SITE_VIEWPORT } from '../../@generic/constant/site-viewport.constant.ts';
import { SiteDocument } from '../../chrome/component/site-document.component.tsx';
import { buildRootMetadata } from '../../seo/util/build-root-metadata.util.ts';
import { resolveLocaleSegment } from '../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const dynamicParams = false;

export const metadata: Metadata = buildRootMetadata();

export const viewport: Viewport = SITE_VIEWPORT;

interface Props {
    children: ReactNode;
    params: Promise<{ locale: string }>;
}

const LocaleLayout = async ({ children, params }: Props) => {
    const { locale } = await params;

    return <SiteDocument locale={resolveLocaleSegment(locale)}>{children}</SiteDocument>;
};

export default LocaleLayout;
