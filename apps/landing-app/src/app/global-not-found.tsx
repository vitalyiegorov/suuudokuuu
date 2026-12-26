import { SITE_VIEWPORT } from '../@generic/constant/site-viewport.constant.ts';
import { SiteDocument } from '../chrome/component/site-document.component.tsx';
import { DEFAULT_LOCALE } from '../i18n/constant/default-locale.constant.ts';
import { buildRootMetadata } from '../seo/util/build-root-metadata.util.ts';

import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
    ...buildRootMetadata(),
    title: '404: This page could not be found.',
    robots: { index: false }
};

export const viewport: Viewport = SITE_VIEWPORT;

const GlobalNotFound = () => (
    <SiteDocument locale={DEFAULT_LOCALE}>
        <main>
            <h1>404</h1>
            <p>This page could not be found.</p>
        </main>
    </SiteDocument>
);

export default GlobalNotFound;
