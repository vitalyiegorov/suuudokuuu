import { ORGANIZATION_SCHEMA, SCHEMA_CONTEXT } from '../../constants/schema.constant.ts';
import { SITE_APP_STORE_URL, SITE_GITHUB_URL, SITE_GOOGLE_PLAY_URL, SITE_LICENSE_URL, SITE_ORIGIN } from '../../constants/site.constant.ts';
import { buildLocaleUrl } from '../../utils/build-locale-url.util.ts';
import { extractNodeText } from '../../utils/extract-node-text.util.ts';
import { JsonLd } from '../json-ld/json-ld.tsx';

import type { LocaleType } from '../../types/locale.type.ts';
import type { ReactNode } from 'react';

const APPLICATION_CATEGORY = 'GameApplication';

const OPERATING_SYSTEMS = 'iOS, Android, Web';

const STORE_URLS = [SITE_APP_STORE_URL, SITE_GOOGLE_PLAY_URL];

interface Props {
    locale: LocaleType;
    path: string;
    name: string;
    description: string;
    features: readonly ReactNode[];
}

export const SoftwareApplicationSchema = ({ description, features, locale, name, path }: Props) => {
    const schema = {
        '@context': SCHEMA_CONTEXT,
        '@type': 'SoftwareApplication',
        '@id': `${SITE_ORIGIN}/#software`,
        name,
        description,
        url: buildLocaleUrl(locale, path),
        applicationCategory: APPLICATION_CATEGORY,
        operatingSystem: OPERATING_SYSTEMS,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        isAccessibleForFree: true,
        license: SITE_LICENSE_URL,
        codeRepository: SITE_GITHUB_URL,
        downloadUrl: STORE_URLS,
        installUrl: STORE_URLS,
        screenshot: `${SITE_ORIGIN}/brand/app-screenshot.png`,
        sameAs: [SITE_GITHUB_URL, ...STORE_URLS],
        author: ORGANIZATION_SCHEMA,
        publisher: ORGANIZATION_SCHEMA,
        featureList: features.map(extractNodeText)
    };

    return (
        <>
            <JsonLd data={schema} />
            <ul className="software-feature-list">
                {features.map(feature => (
                    <li key={extractNodeText(feature)}>{feature}</li>
                ))}
            </ul>
        </>
    );
};
