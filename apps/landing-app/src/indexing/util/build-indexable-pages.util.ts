import { buildLocaleUrl } from '../../seo/util/build-locale-url.util.ts';
import { getPageLocales } from '../../seo/util/get-page-locales.util.ts';
import { localizePageMetadata } from '../../seo/util/localize-page-metadata.util.ts';
import { PAGE_METADATA_REGISTRY } from '../constant/page-metadata-registry.constant.ts';

import type { IndexablePageInterface } from '../interface/indexable-page.interface.ts';

export const buildIndexablePages = (): IndexablePageInterface[] =>
    PAGE_METADATA_REGISTRY.flatMap(pageMetadata =>
        getPageLocales(pageMetadata).map(locale => ({
            url: buildLocaleUrl(locale, pageMetadata.path),
            locale,
            pageMetadata: localizePageMetadata(pageMetadata, locale)
        }))
    );
