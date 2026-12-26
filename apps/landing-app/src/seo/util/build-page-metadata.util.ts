import { isDefined } from '@rnw-community/shared';

import { SITE_NAME } from '../../@generic/constant/site-name.constant.ts';
import { DEFAULT_LOCALE } from '../../i18n/constant/default-locale.constant.ts';
import { OG_IMAGE_SIZE } from '../constant/og-image-size.constant.ts';

import { buildAlternates } from './build-alternates.util.ts';
import { buildLocaleUrl } from './build-locale-url.util.ts';
import { buildOgImageUrl } from './build-og-image-url.util.ts';
import { localizePageMetadata } from './localize-page-metadata.util.ts';

import type { LocaleType } from '../../i18n/type/locale.type.ts';
import type { PageMetadataInterface } from '../interface/page-metadata.interface.ts';
import type { Metadata } from 'next';

const OPEN_GRAPH_LOCALES: Readonly<Record<LocaleType, string>> = {
    en: 'en_US',
    ar: 'ar_AR',
    bn: 'bn_IN',
    de: 'de_DE',
    es: 'es_ES',
    fr: 'fr_FR',
    hi: 'hi_IN',
    id: 'id_ID',
    'pt-BR': 'pt_BR',
    sv: 'sv_SE',
    uk: 'uk_UA',
    ur: 'ur_PK',
    zh: 'zh_CN'
};

export const buildPageMetadata = (pageMetadata: PageMetadataInterface, locale: LocaleType = DEFAULT_LOCALE): Metadata => {
    const { metaDescription, metaTitle, path, publishedAt, title, updatedAt } = localizePageMetadata(pageMetadata, locale);
    const imageUrl = buildOgImageUrl({ path });
    const openGraphImages = [{ url: imageUrl, width: OG_IMAGE_SIZE.WIDTH, height: OG_IMAGE_SIZE.HEIGHT, alt: title }];

    return {
        title: metaTitle,
        description: metaDescription,
        alternates: buildAlternates(pageMetadata, locale),
        openGraph: {
            siteName: SITE_NAME,
            locale: OPEN_GRAPH_LOCALES[locale],
            title: metaTitle,
            description: metaDescription,
            url: buildLocaleUrl(locale, path),
            images: openGraphImages,
            ...(isDefined(pageMetadata.openGraphType)
                ? { type: 'website' }
                : { type: 'article', publishedTime: publishedAt, modifiedTime: updatedAt })
        },
        twitter: {
            card: 'summary_large_image'
        }
    };
};
