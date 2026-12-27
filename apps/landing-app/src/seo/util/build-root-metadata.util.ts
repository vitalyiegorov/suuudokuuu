import { SITE_APP_STORE_ID } from '../../@generic/constant/site-app-store-id.constant.ts';
import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

import type { Metadata } from 'next';

export const buildRootMetadata = (): Metadata => ({
    metadataBase: new URL(SITE_ORIGIN),
    applicationName: SITE_NAME,
    itunes: { appId: SITE_APP_STORE_ID }
});
