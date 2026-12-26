import { buildIndexablePages } from '../indexing/utils/build-indexable-pages.util.ts';
import { buildLanguageAlternates } from '../seo/utils/build-language-alternates.util.ts';

import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const sitemap = (): MetadataRoute.Sitemap =>
    buildIndexablePages().map(({ url, pageMetadata }) => ({
        url,
        lastModified: pageMetadata.updatedAt,
        changeFrequency: pageMetadata.changeFrequency,
        priority: pageMetadata.priority,
        alternates: { languages: buildLanguageAlternates(pageMetadata) }
    }));

export default sitemap;
