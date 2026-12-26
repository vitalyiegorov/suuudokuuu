import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';
import { ORGANIZATION_SCHEMA } from '../constant/organization-schema.constant.ts';
import { SCHEMA_CONTEXT } from '../constant/schema-context.constant.ts';
import { buildLocaleUrl } from '../util/build-locale-url.util.ts';

import { JsonLd } from './json-ld.component.tsx';

import type { LocaleType } from '../../i18n/type/locale.type.ts';
import type { PageMetadataInterface } from '../interface/page-metadata.interface.ts';

interface Props {
    locale: LocaleType;
    metadata: Pick<PageMetadataInterface, 'path' | 'metaDescription' | 'publishedAt' | 'updatedAt'>;
}

export const WebSiteSchema = ({ locale, metadata }: Props) => {
    const schema = {
        '@context': SCHEMA_CONTEXT,
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        name: SITE_NAME,
        description: metadata.metaDescription,
        url: buildLocaleUrl(locale, metadata.path),
        inLanguage: locale,
        datePublished: metadata.publishedAt,
        dateModified: metadata.updatedAt,
        publisher: ORGANIZATION_SCHEMA
    };

    return <JsonLd data={schema} />;
};
