import { DEFAULT_LOCALE } from '../../i18n/constant/default-locale.constant.ts';
import { getActiveLocale } from '../../i18n/util/get-active-locale.util.ts';
import { SCHEMA_CONTEXT } from '../constant/schema-context.constant.ts';
import { buildLocaleUrl } from '../util/build-locale-url.util.ts';
import { buildLocalizedPagePath } from '../util/build-localized-page-path.util.ts';
import { localizePageMetadata } from '../util/localize-page-metadata.util.ts';

import { JsonLd } from './json-ld.component.tsx';

import type { PageMetadataInterface } from '../interface/page-metadata.interface.ts';

interface Props {
    metadata: Pick<PageMetadataInterface, 'path' | 'title' | 'translations'>;
    items: readonly Pick<PageMetadataInterface, 'path' | 'title' | 'translations'>[];
}

export const ItemListSchema = ({ items, metadata }: Props) => {
    const locale = getActiveLocale();
    const schema = {
        '@context': SCHEMA_CONTEXT,
        '@type': 'CollectionPage',
        name: localizePageMetadata(metadata, locale).title,
        url: buildLocaleUrl(DEFAULT_LOCALE, buildLocalizedPagePath(metadata)),
        mainEntity: {
            '@type': 'ItemList',
            numberOfItems: items.length,
            itemListElement: items.map((item, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: localizePageMetadata(item, locale).title,
                url: buildLocaleUrl(DEFAULT_LOCALE, buildLocalizedPagePath(item))
            }))
        }
    };

    return <JsonLd data={schema} />;
};
