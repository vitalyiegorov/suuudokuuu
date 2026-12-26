import { SiteDocument } from '../../chrome/components/site-document/site-document.tsx';
import { DEFAULT_LOCALE, SITE_VIEWPORT } from '../../seo/constants/site.constant.ts';
import { buildRootMetadata } from '../../seo/utils/build-root-metadata.util.ts';

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = buildRootMetadata();

export const viewport: Viewport = SITE_VIEWPORT;

interface Props {
    children: ReactNode;
}

const EnglishLayout = ({ children }: Props) => <SiteDocument locale={DEFAULT_LOCALE}>{children}</SiteDocument>;

export default EnglishLayout;
