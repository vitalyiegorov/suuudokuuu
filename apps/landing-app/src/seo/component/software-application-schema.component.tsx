import { SITE_LINKS } from '../../@generic/constant/site-links.constant.ts';
import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';
import { ORGANIZATION_SCHEMA } from '../constant/organization-schema.constant.ts';
import { SCHEMA_CONTEXT } from '../constant/schema-context.constant.ts';
import { buildLocaleUrl } from '../util/build-locale-url.util.ts';
import { extractNodeText } from '../util/extract-node-text.util.ts';

import { JsonLd } from './json-ld.component.tsx';

import type { LocaleType } from '../../i18n/type/locale.type.ts';
import type { ReactNode } from 'react';

const APPLICATION_CATEGORY = 'GameApplication';

const OPERATING_SYSTEMS = 'iOS, Android, Web';

const STORE_URLS = [SITE_LINKS.APP_STORE, SITE_LINKS.GOOGLE_PLAY];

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
        license: SITE_LINKS.LICENSE,
        codeRepository: SITE_LINKS.GITHUB,
        downloadUrl: STORE_URLS,
        installUrl: STORE_URLS,
        screenshot: `${SITE_ORIGIN}/brand/app-screenshot.png`,
        sameAs: [SITE_LINKS.GITHUB, ...STORE_URLS],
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
