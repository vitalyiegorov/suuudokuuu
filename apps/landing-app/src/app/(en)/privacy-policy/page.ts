import { privacyPolicyPageMetadata } from '../../../product/metadata/privacy-policy-page.metadata.ts';
import { PrivacyPolicyPage } from '../../../product/screen/privacy-policy-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(privacyPolicyPageMetadata);

export default PrivacyPolicyPage;
